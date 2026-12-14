import { decodeNatively } from './decodeNatively';
import { looksLikeHeif } from './looksLikeHeif';
import type { ImageProcessor, NativeDecodeResult } from './types';

export interface ImageProcessorDependencies {
    readonly decodeNatively: (source: Blob) => Promise<NativeDecodeResult>;
    readonly looksLikeHeif: (file: File) => Promise<boolean>;
}

/**
 * Builds the per-file image processor. Photos are decoded with the
 * browser's own decoders only (Safari also decodes HEIC natively); the
 * original file is never modified and becomes the asset's render source.
 *
 * When the browser cannot read a file that looks like HEIF/HEIC, the
 * failure says so, so the user learns how to add the photo instead of
 * seeing a generic "unreadable" message.
 */
export function createImageProcessor(
    dependencies: ImageProcessorDependencies,
): ImageProcessor {
    return async (file) => {
        const native = await dependencies.decodeNatively(file);
        if (native.success) {
            return { ...native, renderSource: file };
        }
        if (
            native.reason === 'unreadable-image' &&
            (await dependencies.looksLikeHeif(file))
        ) {
            return { success: false, reason: 'heic-unsupported' };
        }
        return native;
    };
}

export const processImage: ImageProcessor = createImageProcessor({
    decodeNatively,
    looksLikeHeif,
});
