import type { PhotoAsset } from '../../core/images/types';

interface Entry {
    readonly blob: Blob;
    readonly url: string;
    readonly image: HTMLImageElement;
    status: 'loading' | 'loaded' | 'failed';
}

/**
 * Decoded working-copy images for the editor canvas, keyed by asset id.
 * All placements of an asset share one HTMLImageElement, so an asset is
 * decoded once no matter how many times it appears on the board.
 *
 * Only working copies (≤ WORKING_COPY_MAX_EDGE_PX) are ever loaded here;
 * full-resolution originals are never decoded for editing.
 *
 * Lifecycle: `sync` loads new assets and releases removed ones; `dispose`
 * releases everything (the cache stays usable, so React StrictMode's
 * unmount/remount simulation can re-sync it).
 */
export class WorkingCopyImageCache {
    private readonly entries = new Map<string, Entry>();
    private readonly listeners = new Set<() => void>();
    private version = 0;

    sync(assets: readonly PhotoAsset[]): void {
        const wanted = new Map(assets.map((asset) => [asset.id, asset]));

        for (const [id, entry] of this.entries) {
            const asset = wanted.get(id);
            if (asset === undefined || asset.workingCopy.blob !== entry.blob) {
                this.release(id);
            }
        }
        for (const asset of assets) {
            if (!this.entries.has(asset.id)) {
                this.load(asset);
            }
        }
    }

    /** The decoded image, or undefined while loading or after a failure. */
    get(assetId: string): HTMLImageElement | undefined {
        const entry = this.entries.get(assetId);
        return entry?.status === 'loaded' ? entry.image : undefined;
    }

    /** Images settled (loaded or failed) out of all being kept. */
    progress(): { readonly completed: number; readonly total: number } {
        let completed = 0;
        for (const entry of this.entries.values()) {
            if (entry.status !== 'loading') {
                completed++;
            }
        }
        return { completed, total: this.entries.size };
    }

    hasFailed(assetId: string): boolean {
        return this.entries.get(assetId)?.status === 'failed';
    }

    dispose(): void {
        for (const id of [...this.entries.keys()]) {
            this.release(id);
        }
    }

    subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    getVersion = (): number => this.version;

    private load(asset: PhotoAsset): void {
        const blob = asset.workingCopy.blob;
        const url = URL.createObjectURL(blob);
        const image = new Image();
        const entry: Entry = { blob, url, image, status: 'loading' };
        this.entries.set(asset.id, entry);

        image.decoding = 'async';
        image.onload = () => {
            if (this.entries.get(asset.id) === entry) {
                entry.status = 'loaded';
                this.emit();
            }
        };
        image.onerror = () => {
            if (this.entries.get(asset.id) === entry) {
                entry.status = 'failed';
                this.emit();
            }
        };
        image.src = url;
    }

    private release(id: string): void {
        const entry = this.entries.get(id);
        if (entry === undefined) {
            return;
        }
        this.entries.delete(id);
        entry.image.onload = null;
        entry.image.onerror = null;
        // Dropping the source lets the browser free the decoded bitmap.
        entry.image.removeAttribute('src');
        URL.revokeObjectURL(entry.url);
        this.emit();
    }

    private emit(): void {
        this.version++;
        for (const listener of this.listeners) {
            listener();
        }
    }
}
