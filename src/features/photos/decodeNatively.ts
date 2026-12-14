import {
    THUMBNAIL_MAX_EDGE_PX,
    WORKING_COPY_MAX_EDGE_PX,
} from '../../core/images/constants';
import { fitWithin } from '../../core/images/fitWithin';
import { hasTransparency } from '../../core/images/hasTransparency';
import type { WorkingCopy } from '../../core/images/types';
import { validateImageDimensions } from '../../core/images/validation';
import type { NativeDecodeResult } from './types';

const THUMBNAIL_MIME_TYPE = 'image/jpeg';
const THUMBNAIL_QUALITY = 0.85;
/** JPEG has no alpha channel; transparent areas are filled with this. */
const THUMBNAIL_BACKGROUND = '#ffffff';

const WORKING_COPY_JPEG_QUALITY = 0.92;

/**
 * Decodes an image with the browser's own decoders, reads its oriented
 * dimensions and creates a thumbnail and an editor working copy from the
 * same decode.
 *
 * Expected failures (unsupported format, corrupt data, oversized image) are
 * returned as results, never thrown.
 *
 * Browser assumptions (verify manually, not covered by unit tests):
 * - naturalWidth/naturalHeight and drawImage apply EXIF orientation
 *   (default `image-orientation: from-image` in current browsers).
 * - Dimensions are available after the load event, before a full decode, so
 *   oversized images are rejected before being drawn.
 */
export async function decodeNatively(
    source: Blob,
): Promise<NativeDecodeResult> {
    const url = URL.createObjectURL(source);
    const image = new Image();

    try {
        try {
            await loadImage(image, url);
        } catch {
            return { success: false, reason: 'unreadable-image' };
        }

        const width = image.naturalWidth;
        const height = image.naturalHeight;

        // Some images (e.g. SVGs without intrinsic size) report 0 here.
        if (width <= 0 || height <= 0) {
            return { success: false, reason: 'unreadable-image' };
        }

        const dimensions = validateImageDimensions(width, height);
        if (!dimensions.success) {
            return { success: false, reason: 'image-too-large' };
        }

        const thumbnail = await createThumbnail(image, { width, height });
        if (thumbnail === null) {
            return { success: false, reason: 'thumbnail-failed' };
        }

        const workingCopy = await createWorkingCopy(source, image, {
            width,
            height,
        });
        if (workingCopy === null) {
            return { success: false, reason: 'working-copy-failed' };
        }

        return { success: true, width, height, thumbnail, workingCopy };
    } finally {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute('src');
        URL.revokeObjectURL(url);
    }
}

function loadImage(image: HTMLImageElement, url: string): Promise<void> {
    return new Promise((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Image failed to load'));
        image.decoding = 'async';
        image.src = url;
    });
}

async function createThumbnail(
    image: HTMLImageElement,
    size: { width: number; height: number },
): Promise<Blob | null> {
    const target = fitWithin(size, THUMBNAIL_MAX_EDGE_PX);

    return withCanvas(target, async (canvas, context) => {
        context.fillStyle = THUMBNAIL_BACKGROUND;
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvasToBlob(canvas, THUMBNAIL_MIME_TYPE, THUMBNAIL_QUALITY);
    });
}

/**
 * Downscales to the working-copy size. Never upscales: when the image is
 * already small enough, the (browser-decodable) source blob is reused as is.
 * Transparency is preserved by encoding PNG whenever any pixel is not
 * fully opaque.
 */
async function createWorkingCopy(
    source: Blob,
    image: HTMLImageElement,
    size: { width: number; height: number },
): Promise<WorkingCopy | null> {
    const target = fitWithin(size, WORKING_COPY_MAX_EDGE_PX);
    if (target.width === size.width && target.height === size.height) {
        return { blob: source, ...target };
    }

    const blob = await withCanvas(target, async (canvas, context) => {
        // No background fill: the canvas starts transparent, keeping alpha.
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const pixels = context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height,
        ).data;
        return hasTransparency(pixels)
            ? canvasToBlob(canvas, 'image/png')
            : canvasToBlob(canvas, 'image/jpeg', WORKING_COPY_JPEG_QUALITY);
    });

    return blob === null ? null : { blob, ...target };
}

/**
 * Runs `draw` with a temporary canvas and always releases the canvas
 * backing store afterwards (iOS Safari enforces a total canvas memory
 * budget). Returns null on any drawing or encoding error.
 */
async function withCanvas(
    size: { width: number; height: number },
    draw: (
        canvas: HTMLCanvasElement,
        context: CanvasRenderingContext2D,
    ) => Promise<Blob | null>,
): Promise<Blob | null> {
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;

    try {
        const context = canvas.getContext('2d');
        if (context === null) {
            return null;
        }
        // `return await` keeps the canvas alive until encoding finishes,
        // before the finally block releases it.
        return await draw(canvas, context);
    } catch {
        return null;
    } finally {
        canvas.width = 0;
        canvas.height = 0;
    }
}

function canvasToBlob(
    canvas: HTMLCanvasElement,
    type: string,
    quality?: number,
): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}
