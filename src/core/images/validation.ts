import type { ValidationResult } from './types';
import {
    MAX_FILE_SIZE_BYTES,
    MAX_IMAGE_PIXELS,
    MAX_PHOTO_COUNT,
} from './constants';

export function validateFileSize(size: number): ValidationResult {
    if (size < 0 || !Number.isInteger(size)) {
        throw new RangeError('File size must be a non-negative integer');
    }
    if (size === 0) {
        return { success: false, reason: 'empty-file' };
    }
    if (size > MAX_FILE_SIZE_BYTES) {
        return { success: false, reason: 'file-too-large' };
    }

    return { success: true };
}

export function validatePhotoCount(
    currentCount: number,
    newCount: number,
): ValidationResult {
    if (
        currentCount < 0 ||
        newCount < 0 ||
        !Number.isInteger(currentCount) ||
        !Number.isInteger(newCount)
    ) {
        throw new RangeError('Photo counts must be non-negative integers');
    }
    if (currentCount + newCount > MAX_PHOTO_COUNT) {
        return { success: false, reason: 'photo-limit-reached' };
    }

    return { success: true };
}
export function validateImageDimensions(
    width: number,
    height: number,
): ValidationResult {
    if (
        width <= 0 ||
        height <= 0 ||
        !Number.isInteger(width) ||
        !Number.isInteger(height)
    ) {
        throw new RangeError('Image dimensions must be positive integers');
    }
    if (width * height > MAX_IMAGE_PIXELS) {
        return { success: false, reason: 'image-too-large' };
    }

    return { success: true };
}
