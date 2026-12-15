/**
 * IndexedDB database layout.
 *
 * The database version changes only when stores or indexes change; record
 * contents are versioned separately (CURRENT_SCHEMA_VERSION in records.ts).
 */
// Storage identifiers below predate the Wishsylva name and must never be
// renamed: browsers key saved projects by them, so a new name would hide
// every existing project.
export const DATABASE_NAME = 'vision-board-maker';
export const DATABASE_VERSION = 1;

export const PROJECTS_STORE = 'projects';
export const ASSETS_STORE = 'assets';
export const META_STORE = 'meta';
export const ASSETS_BY_PROJECT_INDEX = 'projectId';

export const CURRENT_PROJECT_KEY = 'currentProjectId';

export function openDatabase(
    factory: IDBFactory | undefined = globalThis.indexedDB,
): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (factory === undefined) {
            reject(new Error('IndexedDB is not available'));
            return;
        }
        let request: IDBOpenDBRequest;
        try {
            request = factory.open(DATABASE_NAME, DATABASE_VERSION);
        } catch (error) {
            // e.g. SecurityError in some privacy modes.
            reject(error);
            return;
        }
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
                db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(ASSETS_STORE)) {
                const assets = db.createObjectStore(ASSETS_STORE, {
                    keyPath: 'id',
                });
                assets.createIndex(ASSETS_BY_PROJECT_INDEX, 'projectId');
            }
            if (!db.objectStoreNames.contains(META_STORE)) {
                db.createObjectStore(META_STORE, { keyPath: 'key' });
            }
        };
        request.onsuccess = () => {
            const db = request.result;
            // Let a newer version of the app (another tab) upgrade the
            // database; this tab's next save then fails visibly.
            db.onversionchange = () => db.close();
            resolve(db);
        };
        request.onerror = () => reject(request.error);
        request.onblocked = () =>
            reject(new Error('The database is blocked by another tab'));
    });
}

export function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/**
 * Resolves when the transaction commits; rejects if it aborts.
 *
 * Request errors are deliberately NOT handled (no preventDefault): an
 * unhandled request error aborts the whole transaction, which is what
 * keeps multi-record writes all-or-nothing.
 */
export function transactionDone(transaction: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () =>
            reject(
                transaction.error ?? new DOMException('Aborted', 'AbortError'),
            );
    });
}
