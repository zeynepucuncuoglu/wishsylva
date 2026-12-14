import type { PhotoAsset } from '../../core/images/types';
import {
    CURRENT_SCHEMA_VERSION,
    parseAssetRecord,
    parseProjectRecord,
    toAssetRecord,
    toProjectRecord,
    type ProjectDocument,
} from '../../core/persistence/records';
import {
    ASSETS_BY_PROJECT_INDEX,
    ASSETS_STORE,
    CURRENT_PROJECT_KEY,
    META_STORE,
    PROJECTS_STORE,
    requestToPromise,
    transactionDone,
} from './database';

export type LoadProjectResult =
    | {
          readonly kind: 'loaded';
          readonly document: ProjectDocument;
          readonly revision: number;
          /** In library order. */
          readonly assets: readonly PhotoAsset[];
          /** Photos listed by the project whose records could not be read. */
          readonly unreadableAssets: number;
          readonly droppedPlacements: number;
          /**
           * Stored photos the project no longer lists (kept for undo when the
           * last session ended). Safe to delete.
           */
          readonly orphanAssetIds: readonly string[];
      }
    | { readonly kind: 'not-found' }
    | { readonly kind: 'unsupported-version' }
    | { readonly kind: 'corrupt' };

export interface SaveRequest {
    readonly document: ProjectDocument;
    /** Revision this tab last loaded or saved (0 = never saved). */
    readonly expectedRevision: number;
    readonly putAssets: readonly PhotoAsset[];
    readonly deleteAssetIds: readonly string[];
}

export type SaveResult =
    | { readonly success: true; readonly revision: number }
    | {
          readonly success: false;
          /**
           * conflict: the stored project changed since this tab read it
           * (another tab saved, or deleted it). Nothing was written.
           * quota: the browser refused to store more data.
           */
          readonly reason: 'conflict' | 'quota' | 'failed';
      };

export interface ProjectSummary {
    readonly id: string;
    /** False when the record is damaged or from a newer app version. */
    readonly readable: boolean;
    readonly name: string;
    readonly photoCount: number;
    readonly updatedAt: number;
}

/** Storage for projects. Every method is one IndexedDB transaction. */
export interface ProjectStore {
    getCurrentProjectId(): Promise<string | null>;
    setCurrentProjectId(id: string): Promise<void>;
    loadProject(id: string): Promise<LoadProjectResult>;
    saveProject(request: SaveRequest): Promise<SaveResult>;
    listProjects(): Promise<ProjectSummary[]>;
    deleteProject(id: string): Promise<void>;
    /** Closes the database connection; the store is unusable afterwards. */
    close(): void;
}

export class IndexedDbProjectStore implements ProjectStore {
    private readonly db: IDBDatabase;
    private readonly now: () => number;

    constructor(db: IDBDatabase, now: () => number = Date.now) {
        this.db = db;
        this.now = now;
    }

    close(): void {
        this.db.close();
    }

    async getCurrentProjectId(): Promise<string | null> {
        const tx = this.db.transaction(META_STORE, 'readonly');
        const entry: unknown = await requestToPromise(
            tx.objectStore(META_STORE).get(CURRENT_PROJECT_KEY),
        );
        return isMetaEntry(entry) ? entry.value : null;
    }

    async setCurrentProjectId(id: string): Promise<void> {
        const tx = this.db.transaction(META_STORE, 'readwrite');
        tx.objectStore(META_STORE).put({ key: CURRENT_PROJECT_KEY, value: id });
        await transactionDone(tx);
    }

    async loadProject(id: string): Promise<LoadProjectResult> {
        const tx = this.db.transaction(
            [PROJECTS_STORE, ASSETS_STORE],
            'readonly',
        );
        // Both reads in one transaction: a consistent snapshot.
        const [rawProject, rawAssets] = await Promise.all([
            requestToPromise(tx.objectStore(PROJECTS_STORE).get(id)),
            requestToPromise(
                tx
                    .objectStore(ASSETS_STORE)
                    .index(ASSETS_BY_PROJECT_INDEX)
                    .getAll(id),
            ),
        ]);
        if (rawProject === undefined) {
            return { kind: 'not-found' };
        }
        const parsed = parseProjectRecord(rawProject);
        if (parsed.kind !== 'ok') {
            return { kind: parsed.kind };
        }
        const { record } = parsed;

        const listed = new Set(record.assetIds);
        const orphanAssetIds: string[] = [];
        for (const raw of rawAssets) {
            const { id: rawId, schemaVersion } = raw as {
                id?: unknown;
                schemaVersion?: unknown;
            };
            if (
                typeof rawId === 'string' &&
                !listed.has(rawId) &&
                // Never delete what a newer app version wrote.
                typeof schemaVersion === 'number' &&
                schemaVersion <= CURRENT_SCHEMA_VERSION
            ) {
                orphanAssetIds.push(rawId);
            }
        }

        const assetsById = new Map<string, PhotoAsset>();
        for (const raw of rawAssets) {
            const asset = parseAssetRecord(raw, id);
            if (asset !== null) {
                assetsById.set(asset.id, asset);
            }
        }
        const assets: PhotoAsset[] = [];
        for (const assetId of record.assetIds) {
            const asset = assetsById.get(assetId);
            if (asset !== undefined) {
                assets.push(asset);
            }
        }
        const present = new Set(assets.map((asset) => asset.id));
        const placements = record.placements.filter((p) =>
            present.has(p.assetId),
        );

        return {
            kind: 'loaded',
            revision: record.revision,
            document: {
                id: record.id,
                name: record.name,
                deviceId: record.deviceId,
                createdAt: record.createdAt,
                assetIds: assets.map((asset) => asset.id),
                placements,
                seenAssetIds: record.seenAssetIds.filter((assetId) =>
                    present.has(assetId),
                ),
            },
            assets,
            unreadableAssets: record.assetIds.length - assets.length,
            orphanAssetIds,
            droppedPlacements:
                parsed.droppedPlacements +
                (record.placements.length - placements.length),
        };
    }

    async saveProject(request: SaveRequest): Promise<SaveResult> {
        const { document } = request;
        let tx: IDBTransaction;
        try {
            tx = this.db.transaction(
                [PROJECTS_STORE, ASSETS_STORE, META_STORE],
                'readwrite',
            );
        } catch (error) {
            // e.g. InvalidStateError when the connection was closed.
            console.error('Could not start a save transaction', error);
            return { success: false, reason: 'failed' };
        }
        const done = transactionDone(tx);
        const projects = tx.objectStore(PROJECTS_STORE);
        let conflict = false;
        const revision = request.expectedRevision + 1;

        // Read, compare and write inside ONE transaction, so no other tab
        // can save in between (IndexedDB serializes overlapping
        // readwrite transactions).
        const read = projects.get(document.id);
        read.onsuccess = () => {
            const stored: unknown = read.result;
            const storedRevision =
                stored === undefined ? 0 : revisionOf(stored);
            if (storedRevision !== request.expectedRevision) {
                conflict = true;
                tx.abort();
                return;
            }
            const assets = tx.objectStore(ASSETS_STORE);
            for (const asset of request.putAssets) {
                assets.put(toAssetRecord(asset, document.id));
            }
            for (const id of request.deleteAssetIds) {
                assets.delete(id);
            }
            projects.put(toProjectRecord(document, revision, this.now()));
            tx.objectStore(META_STORE).put({
                key: CURRENT_PROJECT_KEY,
                value: document.id,
            });
        };

        try {
            await done;
            return { success: true, revision };
        } catch (error) {
            if (conflict) {
                return { success: false, reason: 'conflict' };
            }
            if (isQuotaError(error)) {
                return { success: false, reason: 'quota' };
            }
            console.error('Saving the project failed', error);
            return { success: false, reason: 'failed' };
        }
    }

    async listProjects(): Promise<ProjectSummary[]> {
        const tx = this.db.transaction(PROJECTS_STORE, 'readonly');
        const records: unknown[] = await requestToPromise(
            tx.objectStore(PROJECTS_STORE).getAll(),
        );
        const summaries: ProjectSummary[] = [];
        for (const raw of records) {
            const parsed = parseProjectRecord(raw);
            if (parsed.kind === 'ok') {
                summaries.push({
                    id: parsed.record.id,
                    readable: true,
                    name: parsed.record.name,
                    photoCount: parsed.record.assetIds.length,
                    updatedAt: parsed.record.updatedAt,
                });
            } else {
                const id = (raw as { id?: unknown }).id;
                if (typeof id === 'string') {
                    summaries.push({
                        id,
                        readable: false,
                        name: 'Unreadable project',
                        photoCount: 0,
                        updatedAt: 0,
                    });
                }
            }
        }
        return summaries.sort((a, b) => b.updatedAt - a.updatedAt);
    }

    async deleteProject(id: string): Promise<void> {
        const tx = this.db.transaction(
            [PROJECTS_STORE, ASSETS_STORE, META_STORE],
            'readwrite',
        );
        const done = transactionDone(tx);
        tx.objectStore(PROJECTS_STORE).delete(id);
        const assets = tx.objectStore(ASSETS_STORE);
        const keys = assets.index(ASSETS_BY_PROJECT_INDEX).getAllKeys(id);
        keys.onsuccess = () => {
            for (const key of keys.result) {
                assets.delete(key);
            }
        };
        const meta = tx.objectStore(META_STORE);
        const current = meta.get(CURRENT_PROJECT_KEY);
        current.onsuccess = () => {
            const entry: unknown = current.result;
            if (isMetaEntry(entry) && entry.value === id) {
                meta.delete(CURRENT_PROJECT_KEY);
            }
        };
        await done;
    }
}

function revisionOf(record: unknown): number {
    const { revision, schemaVersion } = record as {
        revision?: unknown;
        schemaVersion?: unknown;
    };
    // A record from a newer app version, or an unreadable one, never
    // matches, so it is never overwritten.
    if (
        typeof schemaVersion !== 'number' ||
        schemaVersion > CURRENT_SCHEMA_VERSION ||
        typeof revision !== 'number'
    ) {
        return Number.NaN;
    }
    return revision;
}

function isMetaEntry(value: unknown): value is { key: string; value: string } {
    return (
        typeof value === 'object' &&
        value !== null &&
        typeof (value as { value?: unknown }).value === 'string'
    );
}

export function isQuotaError(error: unknown): boolean {
    return (
        error instanceof DOMException &&
        (error.name === 'QuotaExceededError' ||
            // Older Firefox
            error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    );
}
