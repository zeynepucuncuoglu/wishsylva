import {
    WALLPAPER_BACKGROUND,
    type ExportPlan,
} from '../../core/export/planExport';

/**
 * Decoded images kept alive at once. Images are decoded one at a time in
 * layer order; an image is kept only while a later layer still needs it,
 * so memory stays bounded even with 50 full-resolution photos.
 */
const MAX_LIVE_IMAGES = 2;

export interface DecodedImage {
    readonly source: CanvasImageSource;
    /** Pixel size of the decoded (oriented) image. */
    readonly width: number;
    readonly height: number;
    /** Frees the decoded pixels and any object URL. Idempotent. */
    readonly release: () => void;
}

export interface WallpaperCanvas {
    readonly context: CanvasRenderingContext2D;
    readonly toBlob: () => Promise<Blob | null>;
    /** Frees the canvas backing store. */
    readonly release: () => void;
}

export interface RenderDependencies {
    /** Returns null when the browser cannot allocate the canvas. */
    readonly createCanvas: (
        width: number,
        height: number,
    ) => WallpaperCanvas | null;
    /** Rejects when the blob cannot be decoded. */
    readonly decodeImage: (blob: Blob) => Promise<DecodedImage>;
}

export type RenderProgress =
    | {
          readonly phase: 'drawing';
          readonly completed: number;
          readonly total: number;
      }
    | { readonly phase: 'encoding' };

export type RenderFailureReason =
    'photo-unreadable' | 'canvas-unavailable' | 'encoding-failed' | 'cancelled';

export type RenderResult =
    | { readonly success: true; readonly blob: Blob }
    | {
          readonly success: false;
          readonly reason: RenderFailureReason;
          /** For 'photo-unreadable': the asset that failed. */
          readonly assetId?: string;
      };

export interface RenderOptions {
    readonly plan: ExportPlan;
    /** Full-resolution source of each asset (PhotoAsset.renderSource). */
    readonly sources: ReadonlyMap<string, Blob>;
    readonly onProgress?: (progress: RenderProgress) => void;
    readonly signal?: AbortSignal;
    readonly dependencies?: RenderDependencies;
}

/**
 * Draws an export plan onto a canvas of exactly plan.width × plan.height
 * and encodes it as PNG. Expected failures (unreadable photo, out of
 * memory, cancellation) are returned, not thrown. All decoded images and
 * the canvas are released before this resolves, whatever the outcome.
 */
export async function renderWallpaper(
    options: RenderOptions,
): Promise<RenderResult> {
    const { plan, sources, onProgress, signal } = options;
    const deps = options.dependencies ?? browserDependencies;
    const live = new Map<string, DecodedImage>();
    const total = plan.operations.length;

    for (const op of plan.operations) {
        if (!sources.has(op.assetId)) {
            throw new Error(`No render source for asset ${op.assetId}`);
        }
    }

    const canvas = deps.createCanvas(plan.width, plan.height);
    if (canvas === null) {
        return { success: false, reason: 'canvas-unavailable' };
    }

    try {
        const ctx = canvas.context;
        ctx.fillStyle = WALLPAPER_BACKGROUND;
        ctx.fillRect(0, 0, plan.width, plan.height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        onProgress?.({ phase: 'drawing', completed: 0, total });

        for (const [index, op] of plan.operations.entries()) {
            if (signal?.aborted) {
                return { success: false, reason: 'cancelled' };
            }

            let image = live.get(op.assetId);
            if (image === undefined) {
                // Make room before decoding the next image.
                while (live.size >= MAX_LIVE_IMAGES) {
                    const [oldestId, oldest] = live.entries().next().value as [
                        string,
                        DecodedImage,
                    ];
                    oldest.release();
                    live.delete(oldestId);
                }
                try {
                    image = await deps.decodeImage(
                        sources.get(op.assetId) as Blob,
                    );
                } catch (error) {
                    console.error('Export: could not decode photo', error);
                    return {
                        success: false,
                        reason: 'photo-unreadable',
                        assetId: op.assetId,
                    };
                }
                live.set(op.assetId, image);
                if (signal?.aborted) {
                    return { success: false, reason: 'cancelled' };
                }
            }

            const { crop } = op;
            ctx.save();
            ctx.translate(op.centerX, op.centerY);
            ctx.rotate(op.rotation);
            ctx.drawImage(
                image.source,
                crop.x * image.width,
                crop.y * image.height,
                crop.width * image.width,
                crop.height * image.height,
                -op.width / 2,
                -op.height / 2,
                op.width,
                op.height,
            );
            ctx.restore();

            if (op.isLastUseOfAsset) {
                image.release();
                live.delete(op.assetId);
            }
            onProgress?.({ phase: 'drawing', completed: index + 1, total });
        }

        onProgress?.({ phase: 'encoding' });
        let blob: Blob | null = null;
        try {
            blob = await canvas.toBlob();
        } catch (error) {
            console.error('Export: PNG encoding failed', error);
        }
        if (signal?.aborted) {
            return { success: false, reason: 'cancelled' };
        }
        return blob === null || blob.size === 0
            ? { success: false, reason: 'encoding-failed' }
            : { success: true, blob };
    } finally {
        for (const image of live.values()) {
            image.release();
        }
        live.clear();
        canvas.release();
    }
}

export const browserDependencies: RenderDependencies = {
    createCanvas(width, height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        // Fails (null) when the browser cannot allocate the backing store.
        const context = canvas.getContext('2d');
        if (context === null) {
            canvas.width = 0;
            canvas.height = 0;
            return null;
        }
        return {
            context,
            toBlob: () =>
                new Promise((resolve) => canvas.toBlob(resolve, 'image/png')),
            release() {
                // Shrinking frees the backing store immediately (important
                // on iOS, which caps total canvas memory).
                canvas.width = 0;
                canvas.height = 0;
            },
        };
    },

    async decodeImage(blob) {
        // HTMLImageElement applies EXIF orientation exactly as it did when
        // the asset's width/height were measured at upload.
        const url = URL.createObjectURL(blob);
        const image = new Image();
        let released = false;
        const release = () => {
            if (!released) {
                released = true;
                image.removeAttribute('src');
                URL.revokeObjectURL(url);
            }
        };
        try {
            image.decoding = 'async';
            image.src = url;
            await image.decode();
        } catch (error) {
            release();
            throw error;
        }
        return {
            source: image,
            width: image.naturalWidth,
            height: image.naturalHeight,
            release,
        };
    },
};
