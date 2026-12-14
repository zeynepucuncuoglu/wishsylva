import { clamp } from '../math/clamp';
import type { CropRect } from './types';

/** Shows the whole photo. */
export const FULL_CROP: CropRect = { x: 0, y: 0, width: 1, height: 1 };

/** Largest zoom offered by the crop tool (crop = 1/5 of the largest crop). */
export const MAX_CROP_ZOOM = 5;

/** Tolerance for floating-point drift at the image edges. */
const EPSILON = 1e-9;

export function isValidCrop(crop: CropRect): boolean {
    const values = [crop.x, crop.y, crop.width, crop.height];
    return (
        values.every(Number.isFinite) &&
        crop.width > 0 &&
        crop.height > 0 &&
        crop.x >= -EPSILON &&
        crop.y >= -EPSILON &&
        crop.x + crop.width <= 1 + EPSILON &&
        crop.y + crop.height <= 1 + EPSILON
    );
}

export function isFullCrop(crop: CropRect): boolean {
    return (
        Math.abs(crop.x) < EPSILON &&
        Math.abs(crop.y) < EPSILON &&
        Math.abs(crop.width - 1) < EPSILON &&
        Math.abs(crop.height - 1) < EPSILON
    );
}

/**
 * Width/height of the visible part of a photo, given the aspect ratio of
 * the whole (oriented) photo. Crop coordinates are normalized per axis, so
 * the image aspect ratio has to be applied.
 */
export function croppedAspectRatio(
    imageAspectRatio: number,
    crop: CropRect,
): number {
    return (imageAspectRatio * crop.width) / crop.height;
}

/**
 * Normalized size of the largest crop with the given displayed aspect ratio
 * that fits inside the image.
 */
export function largestCropSize(
    imageAspectRatio: number,
    targetAspectRatio: number,
): { width: number; height: number } {
    if (!(imageAspectRatio > 0 && targetAspectRatio > 0)) {
        throw new RangeError('Aspect ratios must be positive');
    }
    return targetAspectRatio >= imageAspectRatio
        ? { width: 1, height: imageAspectRatio / targetAspectRatio }
        : { width: targetAspectRatio / imageAspectRatio, height: 1 };
}

export interface CropSettings {
    /** Displayed aspect ratio (width / height) of the cropped photo. */
    readonly aspectRatio: number;
    /** 1 = largest crop of that ratio; up to MAX_CROP_ZOOM. */
    readonly zoom: number;
    /** Desired crop center, normalized; moved inside the image if needed. */
    readonly centerX: number;
    readonly centerY: number;
}

/** Builds a valid crop rectangle; the center is clamped so it stays inside the image. */
export function makeCrop(
    imageAspectRatio: number,
    settings: CropSettings,
): CropRect {
    const zoom = clamp(settings.zoom, 1, MAX_CROP_ZOOM);
    const largest = largestCropSize(imageAspectRatio, settings.aspectRatio);
    const width = largest.width / zoom;
    const height = largest.height / zoom;
    const centerX = clamp(settings.centerX, width / 2, 1 - width / 2);
    const centerY = clamp(settings.centerY, height / 2, 1 - height / 2);
    return {
        x: centerX - width / 2,
        y: centerY - height / 2,
        width,
        height,
    };
}

/** Inverse of makeCrop, used to start the crop tool from an existing crop. */
export function cropSettingsOf(
    imageAspectRatio: number,
    crop: CropRect,
): CropSettings {
    const aspectRatio = croppedAspectRatio(imageAspectRatio, crop);
    const largest = largestCropSize(imageAspectRatio, aspectRatio);
    return {
        aspectRatio,
        zoom: clamp(largest.width / crop.width, 1, MAX_CROP_ZOOM),
        centerX: crop.x + crop.width / 2,
        centerY: crop.y + crop.height / 2,
    };
}

/**
 * New placement width after its displayed aspect ratio changes (because of
 * a crop), keeping the longest edge, so the photo neither balloons nor
 * shrinks on the board.
 */
export function widthForAspectChange(
    width: number,
    oldAspectRatio: number,
    newAspectRatio: number,
): number {
    const longEdge = oldAspectRatio >= 1 ? width : width / oldAspectRatio;
    return newAspectRatio >= 1 ? longEdge : longEdge * newAspectRatio;
}
