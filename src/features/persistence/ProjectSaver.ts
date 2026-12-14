import type { PhotoAsset } from '../../core/images/types';
import type { ProjectDocument } from '../../core/persistence/records';
import type { ProjectStore } from './projectRepository';

export interface ProjectSnapshot {
    readonly document: ProjectDocument;
    /** Every photo of the project, in library order. */
    readonly assets: readonly PhotoAsset[];
    /**
     * Photos removed from the project that undo can still bring back. Their
     * records are kept (not listed in the document) until they leave the
     * history; leftovers are cleaned up on the next load.
     */
    readonly retainedAssets?: readonly PhotoAsset[];
}

export type SaveStatus =
    /** Everything is stored. */
    | { readonly kind: 'saved' }
    /** Changes are waiting for the debounce delay. */
    | { readonly kind: 'pending' }
    | { readonly kind: 'saving' }
    | { readonly kind: 'error'; readonly reason: 'quota' | 'failed' }
    /** Another tab changed or deleted this project; saving has stopped. */
    | { readonly kind: 'conflict' };

export interface ProjectSaverOptions {
    readonly store: ProjectStore;
    readonly projectId: string;
    /** What is known to be stored already. */
    readonly baseline: {
        readonly revision: number;
        /** Null when the project has never been saved. */
        readonly document: ProjectDocument | null;
        readonly assetIds: readonly string[];
    };
    readonly onStatusChange: (status: SaveStatus) => void;
    /** Delay for layout-only changes (photo moves etc.). */
    readonly debounceMs?: number;
}

const DEFAULT_DEBOUNCE_MS = 400;

/**
 * Keeps the stored project in step with the in-memory project.
 *
 * - Only the LATEST snapshot is written; intermediate states are skipped.
 * - At most one write runs at a time, and writes complete in order, so an
 *   older state can never overwrite a newer one.
 * - Each write is one atomic transaction (assets + document together).
 * - New or removed photos are written without delay (losing a photo is
 *   worse than losing a move); layout changes are debounced.
 * - A failed write keeps the unsaved state: it is retried on the next
 *   change or by retry(). A conflict stops saving for good, so this tab
 *   never overwrites another tab's newer work.
 */
export class ProjectSaver {
    private readonly options: ProjectSaverOptions;
    private readonly debounceMs: number;
    private revision: number;
    private savedDocumentJson: string | null;
    private savedAssetIds: Set<string>;
    private desired: ProjectSnapshot | null = null;
    private timer: ReturnType<typeof setTimeout> | null = null;
    private running: Promise<void> | null = null;
    private status: SaveStatus = { kind: 'saved' };
    private disposed = false;

    constructor(options: ProjectSaverOptions) {
        this.options = options;
        this.debounceMs = options.debounceMs ?? DEFAULT_DEBOUNCE_MS;
        this.revision = options.baseline.revision;
        this.savedDocumentJson =
            options.baseline.document === null
                ? null
                : JSON.stringify(options.baseline.document);
        this.savedAssetIds = new Set(options.baseline.assetIds);
    }

    get projectId(): string {
        return this.options.projectId;
    }

    getStatus(): SaveStatus {
        return this.status;
    }

    /** True when some change is not yet stored (pending, saving or failed). */
    hasUnsavedChanges(): boolean {
        return this.desired !== null && !this.isStored(this.desired);
    }

    /** Records the current state; it is written soon. */
    update(snapshot: ProjectSnapshot): void {
        if (snapshot.document.id !== this.options.projectId) {
            // A bug, but never write one project's state into another.
            console.error('ProjectSaver: snapshot of a different project');
            return;
        }
        if (this.disposed || this.status.kind === 'conflict') {
            return;
        }
        this.desired = snapshot;
        if (this.running !== null) {
            return; // The running loop picks up the latest snapshot.
        }
        if (this.isStored(snapshot)) {
            this.clearTimer();
            this.setStatus({ kind: 'saved' });
            return;
        }
        const assetsChanged = !this.sameAssets(snapshot);
        this.setStatus({ kind: 'pending' });
        this.clearTimer();
        this.timer = setTimeout(
            () => {
                this.timer = null;
                void this.run();
            },
            assetsChanged ? 0 : this.debounceMs,
        );
    }

    /**
     * Writes pending changes now and waits for every write to finish.
     * Resolves true when everything is stored.
     */
    async flush(): Promise<boolean> {
        this.clearTimer();
        if (this.running !== null) {
            await this.running;
        }
        if (this.desired !== null && !this.isStored(this.desired)) {
            await this.run();
        }
        return !this.hasUnsavedChanges();
    }

    /** Tries again after a failed save. */
    retry(): void {
        if (this.status.kind === 'error') {
            void this.flush();
        }
    }

    /** Stops scheduling writes. A write already running still completes. */
    dispose(): void {
        this.disposed = true;
        this.clearTimer();
    }

    private run(): Promise<void> {
        if (this.running === null) {
            this.running = this.loop().finally(() => {
                this.running = null;
            });
        }
        return this.running;
    }

    private async loop(): Promise<void> {
        while (this.desired !== null && !this.isStored(this.desired)) {
            if (this.status.kind === 'conflict') {
                return;
            }
            const snapshot = this.desired;
            const stored = storedAssetsOf(snapshot);
            const ids = new Set(stored.map((asset) => asset.id));
            this.setStatus({ kind: 'saving' });

            const result = await this.options.store.saveProject({
                document: snapshot.document,
                expectedRevision: this.revision,
                putAssets: stored.filter(
                    (asset) => !this.savedAssetIds.has(asset.id),
                ),
                deleteAssetIds: [...this.savedAssetIds].filter(
                    (id) => !ids.has(id),
                ),
            });

            if (result.success) {
                this.revision = result.revision;
                this.savedDocumentJson = JSON.stringify(snapshot.document);
                this.savedAssetIds = ids;
            } else if (result.reason === 'conflict') {
                this.setStatus({ kind: 'conflict' });
                return;
            } else {
                this.setStatus({ kind: 'error', reason: result.reason });
                return;
            }
        }
        this.setStatus({ kind: 'saved' });
    }

    private isStored(snapshot: ProjectSnapshot): boolean {
        return (
            this.sameAssets(snapshot) &&
            JSON.stringify(snapshot.document) === this.savedDocumentJson
        );
    }

    private sameAssets(snapshot: ProjectSnapshot): boolean {
        const stored = storedAssetsOf(snapshot);
        return (
            stored.length === this.savedAssetIds.size &&
            stored.every((asset) => this.savedAssetIds.has(asset.id))
        );
    }

    private clearTimer(): void {
        if (this.timer !== null) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }

    private setStatus(status: SaveStatus): void {
        if (this.status.kind === status.kind && status.kind !== 'error') {
            return;
        }
        this.status = status;
        this.options.onStatusChange(status);
    }
}

/** Photos that must be in storage: the project's plus those kept for undo. */
function storedAssetsOf(snapshot: ProjectSnapshot): readonly PhotoAsset[] {
    const retained = snapshot.retainedAssets ?? [];
    if (retained.length === 0) {
        return snapshot.assets;
    }
    const ids = new Set(snapshot.assets.map((asset) => asset.id));
    return [
        ...snapshot.assets,
        ...retained.filter((asset) => !ids.has(asset.id)),
    ];
}
