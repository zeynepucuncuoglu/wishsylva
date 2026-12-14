import { describe, expect, it } from 'vitest';
import {
    validateFileSize,
    validateImageDimensions,
    validatePhotoCount,
} from './validation';

import {
    MAX_FILE_SIZE_BYTES,
    MAX_IMAGE_PIXELS,
    MAX_PHOTO_COUNT,
} from './constants';

describe('validateFileSize', () => {
    it('rejects an empty file', () => {
        expect(validateFileSize(0)).toEqual({
            success: false,
            reason: 'empty-file',
        });
    });

    it('rejects a file that is too large', () => {
        expect(validateFileSize(MAX_FILE_SIZE_BYTES + 1)).toEqual({
            success: false,
            reason: 'file-too-large',
        });
    });

    it('accepts a valid file size', () => {
        expect(validateFileSize(MAX_FILE_SIZE_BYTES - 1)).toEqual({
            success: true,
        });
    });

    it('accepts a file size exactly at the limit', () => {
        expect(validateFileSize(MAX_FILE_SIZE_BYTES)).toEqual({
            success: true,
        });
    });

    it('accepts a non-empty file', () => {
        expect(validateFileSize(1)).toEqual({
            success: true,
        });
    });

    it.each([NaN, Infinity, -Infinity, -5, 0.5])(
        'rejects an invalid file size (%s)',
        (size) => {
            expect(() => validateFileSize(size)).toThrow(RangeError);
        },
    );
});

describe('validatePhotoCount', () => {
    it.each([
        [0, 0],
        [0, 1],
        [0, MAX_PHOTO_COUNT],
        [MAX_PHOTO_COUNT - 5, 3],
        [MAX_PHOTO_COUNT - 5, 5],
        [MAX_PHOTO_COUNT, 0],
    ])('accepts %i existing and %i new photos', (currentCount, newCount) => {
        expect(validatePhotoCount(currentCount, newCount)).toEqual({
            success: true,
        });
    });

    it.each([
        [-1, 5],
        [5, -1],
        [NaN, 5],
        [5, NaN],
        [Infinity, 5],
        [5, Infinity],
        [2.5, 5],
        [5, 2.5],
    ])('rejects invalid photo counts (%s, %s)', (currentCount, newCount) => {
        expect(() => validatePhotoCount(currentCount, newCount)).toThrow(
            RangeError,
        );
    });

    it.each([
        [0, MAX_PHOTO_COUNT + 1],
        [MAX_PHOTO_COUNT - 5, 10],
        [MAX_PHOTO_COUNT, 1],
        [MAX_PHOTO_COUNT + 1, 0],
    ])(
        'rejects %i existing and %i new photos exceeding the limit',
        (currentCount, newCount) => {
            expect(validatePhotoCount(currentCount, newCount)).toEqual({
                success: false,
                reason: 'photo-limit-reached',
            });
        },
    );
});

describe('validateImageDimensions', () => {
    it.each([
        [0, 100],
        [100, 0],
        [-100, 100],
        [100, -100],
        [-100, -100],
        [NaN, 100],
        [100, NaN],
        [Infinity, 100],
        [100, Infinity],
        [100.5, 100],
        [100, 100.5],
    ])('rejects invalid dimensions (%s, %s)', (width, height) => {
        expect(() => validateImageDimensions(width, height)).toThrow(
            RangeError,
        );
    });

    it.each([
        [100, 100],
        [4032, 3024],
        [12000, 1000],
        [MAX_IMAGE_PIXELS - 1, 1],
        [MAX_IMAGE_PIXELS, 1],
    ])('accepts valid dimensions (%s, %s)', (width, height) => {
        expect(validateImageDimensions(width, height)).toEqual({
            success: true,
        });
    });

    it.each([
        [MAX_IMAGE_PIXELS + 1, 1],
        [1, MAX_IMAGE_PIXELS + 1],
        [MAX_IMAGE_PIXELS, 2],
    ])('rejects images exceeding the pixel limit (%s, %s)', (width, height) => {
        expect(validateImageDimensions(width, height)).toEqual({
            success: false,
            reason: 'image-too-large',
        });
    });
});
