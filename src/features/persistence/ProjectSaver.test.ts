import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PhotoAsset } from '../../core/images/types';
import type { ProjectDocument } from '../../core/persistence/records';
import { testAsset } from '../../test/assets';
import { ProjectSaver, type SaveStatus } from './ProjectSaver';
import type {
    ProjectStore,
    SaveRequest,
    SaveResult,
} from './projectRepository';

/** Store whose saves complete only when the test resolves them. */
class FakeStore implements ProjectStore {
    requests: SaveRequest[] = [];
    private pending: Array<(result: SaveResult) => void> = [];
    revision = 0;

    saveProject(request: SaveRequest): Promise<SaveResult> {
        this.requests.push(request);
        return new Promise((resolve) => this.pending.push(resolve));
    }

    /** Completes the oldest outstanding save. */
    async complete(result?: SaveResult): Promise<void> {
        const resolve = this.pending.shift();
        if (resolve === undefined) throw new Error('No pending save');
        resolve(result ?? { success: true, revision: ++this.revision });
        await flushPromises();
    }

    get inFlight(): number {
        return this.pending.length;
    }

    getCurrentProjectId = vi.fn();
    setCurrentProjectId = vi.fn();
    loadProject = vi.fn();
    listProjects = vi.fn();
    deleteProject = vi.fn();
    close = vi.fn();
}

async function flushPromises() {
    for (let i = 0; i < 5; i++) await Promise.resolve();
}

function snapshot(
    assets: PhotoAsset[],
    overrides: Partial<ProjectDocument> = {},
) {
    return {
        document: {
            id: 'p1',
            name: 'Board',
            deviceId: null,
            createdAt: 1,
            assetIds: assets.map((a) => a.id),
            placements: [],
            seenAssetIds: [],
            ...overrides,
        },
        assets,
    };
}

let store: FakeStore;
let statuses: SaveStatus['kind'][];

function createSaver(
    baseline: ConstructorParameters<typeof ProjectSaver>[0]['baseline'] = {
        revision: 0,
        document: null,
        assetIds: [],
    },
) {
    return new ProjectSaver({
        store,
        projectId: 'p1',
        baseline,
        debounceMs: 400,
        onStatusChange: (status) => statuses.push(status.kind),
    });
}

beforeEach(() => {
    vi.useFakeTimers();
    store = new FakeStore();
    statuses = [];
});

afterEach(() => {
    vi.useRealTimers();
});

describe('ProjectSaver', () => {
    it('does nothing when the state matches what is stored', () => {
        const doc = snapshot([]).document;
        const saver = createSaver({ revision: 3, document: doc, assetIds: [] });
        saver.update(snapshot([]));
        vi.runAllTimers();
        expect(store.requests).toEqual([]);
        expect(saver.hasUnsavedChanges()).toBe(false);
    });

    it('debounces layout changes and writes only the latest one', async () => {
        const saver = createSaver();
        saver.update(snapshot([], { name: 'one' }));
        vi.advanceTimersByTime(200);
        saver.update(snapshot([], { name: 'two' }));
        vi.advanceTimersByTime(399);
        expect(store.requests).toHaveLength(0);
        vi.advanceTimersByTime(1);
        expect(store.requests).toHaveLength(1);
        expect(store.requests[0].document.name).toBe('two');
        await store.complete();
        expect(statuses.at(-1)).toBe('saved');
        expect(saver.hasUnsavedChanges()).toBe(false);
    });

    it('writes new photos without waiting for the debounce', () => {
        const saver = createSaver();
        saver.update(snapshot([testAsset('a')]));
        vi.advanceTimersByTime(0);
        expect(store.requests).toHaveLength(1);
        expect(store.requests[0].putAssets.map((a) => a.id)).toEqual(['a']);
    });

    it('never runs two writes at once and skips intermediate states', async () => {
        const saver = createSaver();
        saver.update(snapshot([], { name: 'v1' }));
        vi.runAllTimers();
        expect(store.inFlight).toBe(1);

        saver.update(snapshot([], { name: 'v2' }));
        saver.update(snapshot([], { name: 'v3' }));
        vi.runAllTimers();
        expect(store.inFlight).toBe(1);

        await store.complete();
        // The loop continues with the latest state only.
        expect(store.requests.map((r) => r.document.name)).toEqual([
            'v1',
            'v3',
        ]);
        await store.complete();
        expect(store.inFlight).toBe(0);
        expect(saver.hasUnsavedChanges()).toBe(false);
    });

    it('sends only photo differences and the expected revision', async () => {
        const a = testAsset('a');
        const b = testAsset('b');
        const saver = createSaver({
            revision: 5,
            document: null,
            assetIds: ['a'],
        });
        store.revision = 5;
        saver.update(snapshot([b]));
        vi.runAllTimers();
        expect(store.requests[0]).toMatchObject({
            expectedRevision: 5,
            deleteAssetIds: ['a'],
        });
        expect(store.requests[0].putAssets).toEqual([b]);
        await store.complete();

        saver.update(snapshot([b, a]));
        vi.runAllTimers();
        expect(store.requests[1].expectedRevision).toBe(6);
        expect(store.requests[1].putAssets).toEqual([a]);
        expect(store.requests[1].deleteAssetIds).toEqual([]);
    });

    it('keeps unsaved changes after a failure and retries on demand', async () => {
        const saver = createSaver();
        saver.update(snapshot([testAsset('a')]));
        vi.runAllTimers();
        await store.complete({ success: false, reason: 'quota' });
        expect(saver.getStatus()).toEqual({ kind: 'error', reason: 'quota' });
        expect(saver.hasUnsavedChanges()).toBe(true);

        saver.retry();
        await flushPromises();
        expect(store.requests).toHaveLength(2);
        // Still the full difference: nothing was stored the first time.
        expect(store.requests[1].putAssets.map((a) => a.id)).toEqual(['a']);
        await store.complete();
        expect(saver.getStatus()).toEqual({ kind: 'saved' });
    });

    it('stops saving for good after a conflict', async () => {
        const saver = createSaver();
        saver.update(snapshot([], { name: 'mine' }));
        vi.runAllTimers();
        await store.complete({ success: false, reason: 'conflict' });
        expect(saver.getStatus()).toEqual({ kind: 'conflict' });

        saver.update(snapshot([], { name: 'more' }));
        saver.retry();
        vi.runAllTimers();
        await flushPromises();
        expect(store.requests).toHaveLength(1);
    });

    it('flush writes immediately and reports success', async () => {
        const saver = createSaver();
        saver.update(snapshot([], { name: 'x' }));
        const flushed = saver.flush();
        await flushPromises();
        expect(store.requests).toHaveLength(1);
        await store.complete();
        await expect(flushed).resolves.toBe(true);
    });

    it('flush reports false when the write fails', async () => {
        const saver = createSaver();
        saver.update(snapshot([], { name: 'x' }));
        const flushed = saver.flush();
        await flushPromises();
        await store.complete({ success: false, reason: 'failed' });
        await expect(flushed).resolves.toBe(false);
    });

    it('ignores snapshots of another project', () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        const saver = createSaver();
        saver.update(snapshot([], { id: 'other' }));
        vi.runAllTimers();
        expect(store.requests).toEqual([]);
        expect(error).toHaveBeenCalled();
        error.mockRestore();
    });

    it('stops scheduling after dispose', () => {
        const saver = createSaver();
        saver.update(snapshot([], { name: 'x' }));
        saver.dispose();
        vi.runAllTimers();
        expect(store.requests).toEqual([]);
    });

    it('keeps photos retained for undo stored, and deletes them once released', async () => {
        const a = testAsset('a');
        const b = testAsset('b');
        const saver = createSaver({
            revision: 1,
            document: null,
            assetIds: ['a', 'b'],
        });
        store.revision = 1;
        // b removed from the project but still undoable.
        saver.update({ ...snapshot([a]), retainedAssets: [b] });
        vi.runAllTimers();
        expect(store.requests[0].deleteAssetIds).toEqual([]);
        expect(store.requests[0].document.assetIds).toEqual(['a']);
        await store.complete();

        // History dropped b: now it is deleted.
        saver.update({ ...snapshot([a]), retainedAssets: [] });
        vi.runAllTimers();
        expect(store.requests[1].deleteAssetIds).toEqual(['b']);
    });
});
