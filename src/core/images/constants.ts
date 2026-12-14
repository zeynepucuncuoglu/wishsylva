/** Maximum file size in bytes (20 decimal MB). */
export const MAX_FILE_SIZE_BYTES = 20 * 1000 * 1000;

export const MAX_PHOTO_COUNT = 50;

/** Maximum total image pixel count (50 MP). */
export const MAX_IMAGE_PIXELS = 50 * 1000 * 1000;

/**
 * Longest edge of editor working copies, in pixels (provisional).
 * Bounds decoded editor memory to ≈ 1600 × 1200 × 4 B ≈ 7.7 MB per photo.
 */
export const WORKING_COPY_MAX_EDGE_PX = 1600;

/** Longest edge of preview thumbnails, in pixels. */
export const THUMBNAIL_MAX_EDGE_PX = 320;
