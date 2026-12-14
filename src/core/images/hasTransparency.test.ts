import { describe, expect, it } from 'vitest';
import { hasTransparency } from './hasTransparency';

describe('hasTransparency', () => {
    it('returns false when every pixel is opaque', () => {
        expect(
            hasTransparency(
                Uint8ClampedArray.from([1, 2, 3, 255, 0, 0, 0, 255]),
            ),
        ).toBe(false);
    });

    it.each([0, 254])('returns true when a pixel has alpha %i', (alpha) => {
        expect(
            hasTransparency(
                Uint8ClampedArray.from([1, 2, 3, 255, 0, 0, 0, alpha]),
            ),
        ).toBe(true);
    });

    it('returns false for empty data', () => {
        expect(hasTransparency(new Uint8ClampedArray(0))).toBe(false);
    });

    it('throws when the length is not a multiple of 4', () => {
        expect(() => hasTransparency(new Uint8ClampedArray(3))).toThrow(
            RangeError,
        );
    });
});
