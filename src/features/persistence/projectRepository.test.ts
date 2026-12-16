import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ProjectDocument } from '../../core/persistence/records';
import { FULL_CROP } from '../../core/placements/crop';
import { testAsset } from '../../test/assets';
import {
    ASSETS_STORE,
    PROJECTS_STORE,
    openDatabase,
    requestToPromise,
} from './database';
import { ProjectSaver } from './ProjectSaver';
import { IndexedDbProjectStore, isQuotaError } from './projectRepository';

let db: IDBDatabase;
let store: IndexedDbProjectStore;
let clock = 1000;

beforeEach(async () => {
    // A fresh, empty in-memory database for every test.
    db = await openDatabase(new IDBFactory());
    clock = 1000;
    store = new IndexedDbProjectStore(db, () => ++clock);
});

function document(
    id: string,
    assetIds: string[],
    overrides: Partial<ProjectDocument> = {},
): ProjectDocument {
    return {
        id,
        name: `Project ${id}`,
        deviceId: 'iphone-12',
        createdAt: 1,
        assetIds,
        placements: assetIds.map((assetId, index) => ({
            id: `p-${assetId}`,
            assetId,
            centerX: index,
            centerY: 0.5,
            width: 0.4,
            rotation: 0,
            crop: FULL_CROP,
        })),
        seenAssetIds: assetIds,
        ...overrides,
    };
}

async function rawCount(storeName: string): Promise<number> {
    const tx = db.transaction(storeName, 'readonly');
    return requestToPromise(tx.objectStore(storeName).count());
}

describe('IndexedDbProjectStore', () => {
    it('saves and restores a project with its photos', async () => {
        const a = testAsset('a', 'native-small');
        const b = testAsset('b', 'converted');
        const saved = await store.saveProject({
            document: document('p1', ['b', 'a']),
            expectedRevision: 0,
            putAssets: [a, b],
            deleteAssetIds: [],
        });
        expect(saved).toEqual({ success: true, revision: 1 });

        expect(await store.getCurrentProjectId()).toBe('p1');
        const loaded = await store.loadProject('p1');
        expect(loaded.kind).toBe('loaded');
        if (loaded.kind !== 'loaded') return;

        expect(loaded.revision).toBe(1);
        expect(loaded.document).toEqual(document('p1', ['b', 'a']));
        // Library order is preserved.
        expect(loaded.assets.map((asset) => asset.id)).toEqual(['b', 'a']);
        const [restoredB, restoredA] = loaded.assets;
        expect(await restoredA.file.text()).toBe('file-a');
        expect(restoredA.file.name).toBe('a.jpg');
        // Shared blobs come back as shared references, not copies.
        expect(restoredA.renderSource).toBe(restoredA.file);
        expect(restoredA.workingCopy.blob).toBe(restoredA.renderSource);
        expect(await restoredB.renderSource.text()).toBe('render-b');
        expect(await restoredB.workingCopy.blob.text()).toBe('working-b');
        expect(loaded.unreadableAssets).toBe(0);
    });

    it('returns not-found for an unknown project', async () => {
        expect(await store.loadProject('nope')).toEqual({ kind: 'not-found' });
        expect(await store.getCurrentProjectId()).toBeNull();
    });

    it('rejects a stale save and writes nothing (conflict)', async () => {
        await store.saveProject({
            document: document('p1', ['a']),
            expectedRevision: 0,
            putAssets: [testAsset('a')],
            deleteAssetIds: [],
        });
        // A second tab that still thinks the project is unsaved.
        const stale = await store.saveProject({
            document: document('p1', ['a', 'b']),
            expectedRevision: 0,
            putAssets: [testAsset('b')],
            deleteAssetIds: [],
        });
        expect(stale).toEqual({ success: false, reason: 'conflict' });

        const loaded = await store.loadProject('p1');
        expect(loaded.kind === 'loaded' && loaded.document.assetIds).toEqual([
            'a',
        ]);
        expect(await rawCount(ASSETS_STORE)).toBe(1);
    });

    it('treats a project deleted elsewhere as a conflict', async () => {
        await store.saveProject({
            document: document('p1', []),
            expectedRevision: 0,
            putAssets: [],
            deleteAssetIds: [],
        });
        await store.deleteProject('p1');
        const result = await store.saveProject({
            document: document('p1', []),
            expectedRevision: 1,
            putAssets: [],
            deleteAssetIds: [],
        });
        expect(result).toEqual({ success: false, reason: 'conflict' });
    });

    it('applies incremental photo additions and removals', async () => {
        await store.saveProject({
            document: document('p1', ['a', 'b']),
            expectedRevision: 0,
            putAssets: [testAsset('a'), testAsset('b')],
            deleteAssetIds: [],
        });
        const result = await store.saveProject({
            document: document('p1', ['b', 'c']),
            expectedRevision: 1,
            putAssets: [testAsset('c')],
            deleteAssetIds: ['a'],
        });
        expect(result).toEqual({ success: true, revision: 2 });
        const loaded = await store.loadProject('p1');
        expect(
            loaded.kind === 'loaded' && loaded.assets.map((a) => a.id),
        ).toEqual(['b', 'c']);
        expect(await rawCount(ASSETS_STORE)).toBe(2);
    });

    it('never overwrites a project saved by a newer app version', async () => {
        const tx = db.transaction(PROJECTS_STORE, 'readwrite');
        tx.objectStore(PROJECTS_STORE).put({
            id: 'future',
            schemaVersion: 99,
            revision: 0,
        });
        await new Promise((resolve) => (tx.oncomplete = resolve));

        expect(await store.loadProject('future')).toEqual({
            kind: 'unsupported-version',
        });
        const result = await store.saveProject({
            document: document('future', []),
            expectedRevision: 0,
            putAssets: [],
            deleteAssetIds: [],
        });
        expect(result).toEqual({ success: false, reason: 'conflict' });
    });

    it('counts photos whose records cannot be read', async () => {
        await store.saveProject({
            document: document('p1', ['a', 'b']),
            expectedRevision: 0,
            putAssets: [testAsset('a'), testAsset('b')],
            deleteAssetIds: [],
        });
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).put({
            id: 'b',
            projectId: 'p1',
            schemaVersion: 1,
            broken: true,
        });
        await new Promise((resolve) => (tx.oncomplete = resolve));

        const loaded = await store.loadProject('p1');
        expect(loaded.kind).toBe('loaded');
        if (loaded.kind !== 'loaded') return;
        expect(loaded.assets.map((a) => a.id)).toEqual(['a']);
        expect(loaded.unreadableAssets).toBe(1);
        // The placement of the unreadable photo is left out as well.
        expect(loaded.document.placements.map((p) => p.assetId)).toEqual(['a']);
    });

    it('lists projects, newest first, including unreadable ones', async () => {
        await store.saveProject({
            document: document('old', ['a']),
            expectedRevision: 0,
            putAssets: [testAsset('a')],
            deleteAssetIds: [],
        });
        await store.saveProject({
            document: document('new', []),
            expectedRevision: 0,
            putAssets: [],
            deleteAssetIds: [],
        });
        const tx = db.transaction(PROJECTS_STORE, 'readwrite');
        tx.objectStore(PROJECTS_STORE).put({ id: 'broken', schemaVersion: 1 });
        await new Promise((resolve) => (tx.oncomplete = resolve));

        const list = await store.listProjects();
        expect(list.map((p) => [p.id, p.readable, p.photoCount])).toEqual([
            ['new', true, 0],
            ['old', true, 1],
            ['broken', false, 0],
        ]);
    });

    it('deletes a project with all of its photos only', async () => {
        await store.saveProject({
            document: document('keep', ['k']),
            expectedRevision: 0,
            putAssets: [testAsset('k')],
            deleteAssetIds: [],
        });
        await store.saveProject({
            document: document('gone', ['x', 'y']),
            expectedRevision: 0,
            putAssets: [testAsset('x'), testAsset('y')],
            deleteAssetIds: [],
        });
        expect(await store.getCurrentProjectId()).toBe('gone');

        await store.deleteProject('gone');
        expect(await store.loadProject('gone')).toEqual({ kind: 'not-found' });
        expect(await rawCount(ASSETS_STORE)).toBe(1);
        expect(await store.getCurrentProjectId()).toBeNull();
        expect((await store.loadProject('keep')).kind).toBe('loaded');
    });

    it('reports photo records the project no longer lists', async () => {
        // A photo kept for undo when the last session ended.
        await store.saveProject({
            document: document('p1', ['a']),
            expectedRevision: 0,
            putAssets: [testAsset('a'), testAsset('kept')],
            deleteAssetIds: [],
        });
        const loaded = await store.loadProject('p1');
        expect(loaded.kind === 'loaded' && loaded.orphanAssetIds).toEqual([
            'kept',
        ]);
        expect(loaded.kind === 'loaded' && loaded.unreadableAssets).toBe(0);
    });

    it('deletes leftover photo records with the first save after opening', async () => {
        // A photo removed in an earlier session, kept for undo at the time.
        await store.saveProject({
            document: document('p1', ['a']),
            expectedRevision: 0,
            putAssets: [testAsset('a'), testAsset('removed')],
            deleteAssetIds: [],
        });
        const loaded = await store.loadProject('p1');
        if (loaded.kind !== 'loaded') throw new Error('not loaded');
        expect(loaded.orphanAssetIds).toEqual(['removed']);

        // Opening the project hands the leftovers to the saver, as
        // ProjectProvider does; its first save deletes them.
        const saver = new ProjectSaver({
            store,
            projectId: 'p1',
            baseline: {
                revision: loaded.revision,
                document: loaded.document,
                assetIds: [
                    ...loaded.document.assetIds,
                    ...loaded.orphanAssetIds,
                ],
            },
            onStatusChange: () => {},
        });
        saver.update({ document: loaded.document, assets: loaded.assets });
        expect(await saver.flush()).toBe(true);
        saver.dispose();

        expect(await rawCount(ASSETS_STORE)).toBe(1);
        const reloaded = await store.loadProject('p1');
        expect(reloaded.kind === 'loaded' && reloaded.orphanAssetIds).toEqual(
            [],
        );
        expect(reloaded.kind === 'loaded' && reloaded.assets.length).toBe(1);
    });

    it('never treats photo records from a newer app version as leftovers', async () => {
        await store.saveProject({
            document: document('p1', ['a']),
            expectedRevision: 0,
            putAssets: [testAsset('a')],
            deleteAssetIds: [],
        });
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).put({
            schemaVersion: 999,
            id: 'future',
            projectId: 'p1',
        });
        await new Promise((resolve) => (tx.oncomplete = resolve));

        const loaded = await store.loadProject('p1');
        expect(loaded.kind === 'loaded' && loaded.orphanAssetIds).toEqual([]);
    });

    it('writes nothing when a save fails part-way', async () => {
        await store.saveProject({
            document: document('p1', ['a']),
            expectedRevision: 0,
            putAssets: [testAsset('a')],
            deleteAssetIds: [],
        });
        // A record the database cannot store makes the write fail after
        // other records were already queued in the same transaction.
        const unstorable = {
            ...testAsset('bad'),
            file: (() => {}) as unknown as File,
        };
        const result = await store.saveProject({
            document: document('p1', ['b', 'bad']),
            expectedRevision: 1,
            putAssets: [testAsset('b'), unstorable],
            deleteAssetIds: ['a'],
        });

        expect(result.success).toBe(false);
        expect(await rawCount(ASSETS_STORE)).toBe(1);
        const loaded = await store.loadProject('p1');
        expect(loaded.kind === 'loaded' && loaded.revision).toBe(1);
        expect(loaded.kind === 'loaded' && loaded.document.assetIds).toEqual([
            'a',
        ]);
    });

    it('leaves no photo record behind when a project is deleted', async () => {
        await store.saveProject({
            document: document('p1', ['a']),
            expectedRevision: 0,
            // 'kept' is no longer listed (kept for undo): it must go too.
            putAssets: [testAsset('a'), testAsset('kept')],
            deleteAssetIds: [],
        });
        await store.deleteProject('p1');
        expect(await rawCount(ASSETS_STORE)).toBe(0);
        expect(await rawCount(PROJECTS_STORE)).toBe(0);
    });

    it('keeps the device id of every project exactly as saved', async () => {
        // Registry, custom, unknown (e.g. from a newer release) and unset:
        // restoring never replaces or drops the stored device.
        const deviceIds = [
            'iphone-12',
            'custom-1080x2400',
            'phone-from-the-future',
            null,
        ];
        for (const [index, deviceId] of deviceIds.entries()) {
            const id = `d${index}`;
            await store.saveProject({
                document: document(id, [], { deviceId }),
                expectedRevision: 0,
                putAssets: [],
                deleteAssetIds: [],
            });
            const loaded = await store.loadProject(id);
            expect(loaded.kind === 'loaded' && loaded.document.deviceId).toBe(
                deviceId,
            );
        }
    });

    it('keeps the device id when a restored project is saved again', async () => {
        await store.saveProject({
            document: document('p1', [], { deviceId: 'galaxy-s25' }),
            expectedRevision: 0,
            putAssets: [],
            deleteAssetIds: [],
        });
        const first = await store.loadProject('p1');
        if (first.kind !== 'loaded') throw new Error('not loaded');
        await store.saveProject({
            document: { ...first.document, name: 'Renamed' },
            expectedRevision: first.revision,
            putAssets: [],
            deleteAssetIds: [],
        });
        const second = await store.loadProject('p1');
        expect(second.kind === 'loaded' && second.document.deviceId).toBe(
            'galaxy-s25',
        );
    });

    it('remembers the open project', async () => {
        await store.setCurrentProjectId('p9');
        expect(await store.getCurrentProjectId()).toBe('p9');
    });
});

describe('isQuotaError', () => {
    it('recognizes quota errors', () => {
        expect(
            isQuotaError(new DOMException('full', 'QuotaExceededError')),
        ).toBe(true);
        expect(isQuotaError(new DOMException('x', 'AbortError'))).toBe(false);
        expect(isQuotaError(new Error('QuotaExceededError'))).toBe(false);
    });
});
