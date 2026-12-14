export interface PhotoAsset {
    readonly id: string;
    /** The original file, kept untouched for full-quality export. */
    readonly file: File;
    /** Image width in pixels after orientation is applied. */
    readonly width: number;

    /** Image height in pixels after orientation is applied. */
    readonly height: number;

    /**
     * Small, locally generated preview image (same orientation as width/height).
     * Used for UI previews so the full-resolution original is not decoded
     * just to show a thumbnail.
     */
    readonly thumbnail: Blob;

    /**
     * Full-resolution image the browser can decode, oriented like
     * width/height. Use this (not `file`) for editor working copies and
     * export. New photos always use `file` itself (only natively decodable
     * photos are accepted); projects saved by earlier versions may hold a
     * separate, locally converted JPEG here, which keeps working.
     */
    readonly renderSource: Blob;

    /** Reduced-size image for interactive editing (see WorkingCopy). */
    readonly workingCopy: WorkingCopy;
}

/**
 * Image used by the editor canvas, so editing never decodes the full
 * original. Longest edge ≤ WORKING_COPY_MAX_EDGE_PX, never upscaled, same
 * orientation and aspect ratio as the asset. When no downscaling is needed
 * the blob is the renderSource itself; otherwise it is a re-encoded copy
 * (PNG when the image has transparency, JPEG otherwise).
 *
 * Export must use renderSource, not the working copy.
 */
export interface WorkingCopy {
    readonly blob: Blob;
    /** Pixel width of the working copy. */
    readonly width: number;
    /** Pixel height of the working copy. */
    readonly height: number;
}

export type ValidationFailureReason =
    'empty-file' | 'file-too-large' | 'photo-limit-reached' | 'image-too-large';

export type ValidationResult =
    | { readonly success: true }
    | { readonly success: false; readonly reason: ValidationFailureReason };
