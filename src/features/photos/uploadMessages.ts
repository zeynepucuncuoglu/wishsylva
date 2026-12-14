import {
    MAX_FILE_SIZE_BYTES,
    MAX_IMAGE_PIXELS,
    MAX_PHOTO_COUNT,
} from '../../core/images/constants';
import type { UploadFailureReason } from './types';

const MAX_FILE_SIZE_MB = MAX_FILE_SIZE_BYTES / 1_000_000;
const MAX_IMAGE_MEGAPIXELS = MAX_IMAGE_PIXELS / 1_000_000;

/** User-facing explanation for a rejected file. */
export function describeUploadFailure(reason: UploadFailureReason): string {
    switch (reason) {
        case 'empty-file':
            return 'The file is empty.';
        case 'file-too-large':
            return `The file is larger than ${MAX_FILE_SIZE_MB} MB.`;
        case 'image-too-large':
            return `The image is larger than ${MAX_IMAGE_MEGAPIXELS} megapixels.`;
        case 'photo-limit-reached':
            return `The ${MAX_PHOTO_COUNT}-photo limit has been reached.`;
        case 'unreadable-image':
            return "This image couldn't be opened. It may be damaged or in an unsupported format.";
        case 'thumbnail-failed':
            return "A preview couldn't be created for this image.";
        case 'working-copy-failed':
            return "This image couldn't be prepared for editing.";
        case 'heic-unsupported':
            return "This browser can't open HEIC photos. Open Dreamboard in Safari, or save the photo as JPEG and add it again.";
        default: {
            const unhandled: never = reason;
            throw new Error(`Unhandled upload failure reason: ${unhandled}`);
        }
    }
}
