import { MAX_PHOTO_COUNT } from '../../core/images/constants';
import type { PhotoAsset } from '../../core/images/types';
import {
    validateFileSize,
    validatePhotoCount,
} from '../../core/images/validation';
import type {
    ImageProcessor,
    UploadProgress,
    UploadRejection,
    UploadReport,
} from './types';

export interface ProcessPhotoFilesOptions {
    readonly files: readonly File[];
    /** Number of photos the user already has. */
    readonly currentCount: number;
    readonly processImage: ImageProcessor;
    readonly createId: () => string;
    /** Called after each file finishes, whether accepted or rejected. */
    readonly onProgress?: (progress: UploadProgress) => void;
    /** Called as soon as each file is accepted, in selection order. */
    readonly onAccepted?: (asset: PhotoAsset) => void;
}

/**
 * Validates and decodes a selection of files one at a time.
 *
 * - A selection that would exceed the photo limit is refused as a whole.
 * - Files are decoded sequentially to limit peak memory use.
 * - One failing file never prevents the others from being accepted.
 */
export async function processPhotoFiles(
    options: ProcessPhotoFilesOptions,
): Promise<UploadReport> {
    const { files, currentCount } = options;

    const countResult = validatePhotoCount(currentCount, files.length);
    if (!countResult.success) {
        return {
            kind: 'limit-exceeded',
            selected: files.length,
            remaining: Math.max(0, MAX_PHOTO_COUNT - currentCount),
        };
    }

    const accepted: PhotoAsset[] = [];
    const rejected: UploadRejection[] = [];

    for (const [index, file] of files.entries()) {
        const sizeResult = validateFileSize(file.size);

        if (!sizeResult.success) {
            rejected.push({ fileName: file.name, reason: sizeResult.reason });
        } else {
            const imageResult = await options.processImage(file);

            if (imageResult.success) {
                const asset: PhotoAsset = {
                    id: options.createId(),
                    file,
                    width: imageResult.width,
                    height: imageResult.height,
                    thumbnail: imageResult.thumbnail,
                    workingCopy: imageResult.workingCopy,
                    renderSource: imageResult.renderSource,
                };
                accepted.push(asset);
                options.onAccepted?.(asset);
            } else {
                rejected.push({
                    fileName: file.name,
                    reason: imageResult.reason,
                });
            }
        }

        options.onProgress?.({ completed: index + 1, total: files.length });
    }

    return { kind: 'processed', accepted, rejected };
}
