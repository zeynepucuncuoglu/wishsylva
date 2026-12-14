import { describe, expect, it } from 'vitest';
import {
    FULL_CROP,
    MAX_CROP_ZOOM,
    cropSettingsOf,
    croppedAspectRatio,
    isFullCrop,
    isValidCrop,
    largestCropSize,
    makeCrop,
    widthForAspectChange,
} from './crop';
import { placementAspectRatio } from './geometry';

describe('crop validation', () => {
    it('accepts the full crop and inner rectangles', () => {
        expect(isValidCrop(FULL_CROP)).toBe(true);
        expect(isValidCrop({ x: 0.25, y: 0.1, width: 0.5, height: 0.9 })).toBe(
            true,
        );
        expect(isFullCrop(FULL_CROP)).toBe(true);
    });

    it.each([
        { x: -0.1, y: 0, width: 0.5, height: 0.5 },
        { x: 0.6, y: 0, width: 0.5, height: 0.5 },
        { x: 0, y: 0, width: 0, height: 0.5 },
        { x: 0, y: 0, width: 0.5, height: Number.NaN },
    ])('rejects %o', (crop) => {
        expect(isValidCrop(crop)).toBe(false);
    });
});

describe('crop geometry', () => {
    it('applies the image aspect ratio to normalized crops', () => {
        // Half the width of a 2:1 image is a square.
        expect(
            croppedAspectRatio(2, { x: 0, y: 0, width: 0.5, height: 1 }),
        ).toBeCloseTo(1);
        expect(
            placementAspectRatio(
                { width: 400, height: 200 },
                { crop: FULL_CROP },
            ),
        ).toBe(2);
    });

    it('finds the largest crop of a ratio', () => {
        expect(largestCropSize(2, 1)).toEqual({ width: 0.5, height: 1 });
        expect(largestCropSize(1, 2)).toEqual({ width: 1, height: 0.5 });
        expect(largestCropSize(1.5, 1.5)).toEqual({ width: 1, height: 1 });
        expect(() => largestCropSize(0, 1)).toThrow(RangeError);
    });

    it('builds a centered square crop of a landscape photo', () => {
        const crop = makeCrop(2, {
            aspectRatio: 1,
            zoom: 1,
            centerX: 0.5,
            centerY: 0.5,
        });
        expect(crop).toEqual({ x: 0.25, y: 0, width: 0.5, height: 1 });
        expect(croppedAspectRatio(2, crop)).toBeCloseTo(1);
    });

    it('keeps the crop inside the image when the center is out of range', () => {
        const crop = makeCrop(1, {
            aspectRatio: 1,
            zoom: 2,
            centerX: 0.99,
            centerY: -3,
        });
        expect(crop.x + crop.width).toBeCloseTo(1);
        expect(crop.y).toBe(0);
        expect(isValidCrop(crop)).toBe(true);
    });

    it('clamps the zoom', () => {
        const crop = makeCrop(1, {
            aspectRatio: 1,
            zoom: 100,
            centerX: 0.5,
            centerY: 0.5,
        });
        expect(crop.width).toBeCloseTo(1 / MAX_CROP_ZOOM);
    });

    it('round-trips settings through a crop', () => {
        const settings = {
            aspectRatio: 4 / 5,
            zoom: 1.7,
            centerX: 0.4,
            centerY: 0.6,
        };
        const crop = makeCrop(1.5, settings);
        const back = cropSettingsOf(1.5, crop);
        expect(back.aspectRatio).toBeCloseTo(settings.aspectRatio);
        expect(back.zoom).toBeCloseTo(settings.zoom);
        expect(back.centerX).toBeCloseTo(settings.centerX);
        expect(back.centerY).toBeCloseTo(settings.centerY);
    });

    it('keeps the longest edge when the displayed shape changes', () => {
        // Landscape 0.4 wide (2:1) → portrait 1:2 stays 0.4 tall.
        expect(widthForAspectChange(0.4, 2, 0.5)).toBeCloseTo(0.2);
        // Portrait 0.2 wide (1:2, 0.4 tall) → square 0.4.
        expect(widthForAspectChange(0.2, 0.5, 1)).toBeCloseTo(0.4);
    });
});
