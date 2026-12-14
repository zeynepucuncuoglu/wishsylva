import {
    HEIF_SIGNATURE_LENGTH,
    hasHeifSignature,
    isHeifByNameOrType,
} from '../../core/images/heif';

/**
 * Cheap HEIF/HEIC check for a file the browser could not decode: MIME type
 * or extension first, then the file's ISO-BMFF signature (catches HEIC
 * files with a wrong extension or an empty MIME type). Reads at most a few
 * bytes and never decodes the image.
 */
export async function looksLikeHeif(file: File): Promise<boolean> {
    if (isHeifByNameOrType(file.name, file.type)) {
        return true;
    }
    try {
        const buffer = await file.slice(0, HEIF_SIGNATURE_LENGTH).arrayBuffer();
        return hasHeifSignature(new Uint8Array(buffer));
    } catch {
        // The file may have become unreadable (moved or deleted on disk).
        return false;
    }
}
