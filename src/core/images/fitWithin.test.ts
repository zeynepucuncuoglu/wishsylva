import { describe, expect, it } from 'vitest';
import { fitWithin } from './fitWithin';

describe('fitWithin', () => {
    it.each([
        [
            { width: 4032, height: 3024 },
            { width: 1600, height: 1200 },
        ],
        [
            { width: 3024, height: 4032 },
            { width: 1200, height: 1600 },
        ],
        [
            { width: 2000, height: 2000 },
            { width: 1600, height: 1600 },
        ],
        [
            { width: 12000, height: 1000 },
            { width: 1600, height: 133 },
        ],
    ])('scales %o down to %o', (size, expected) => {
        expect(fitWithin(size, 1600)).toEqual(expected);
    });

    it.each([
        { width: 800, height: 600 },
        { width: 1600, height: 900 },
        { width: 1, height: 1 },
    ])('never upscales %o', (size) => {
        expect(fitWithin(size, 1600)).toEqual(size);
    });

    it('keeps very thin images at least 1 px wide', () => {
        expect(fitWithin({ width: 1, height: 50_000 }, 1600)).toEqual({
            width: 1,
            height: 1600,
        });
    });

    it('preserves the aspect ratio closely', () => {
        const result = fitWithin({ width: 4000, height: 2667 }, 1600);
        expect(result.width / result.height).toBeCloseTo(4000 / 2667, 2);
    });

    it.each([
        [{ width: 0, height: 10 }, 1600],
        [{ width: 10.5, height: 10 }, 1600],
        [{ width: 10, height: 10 }, 0],
        [{ width: 10, height: 10 }, Number.NaN],
    ])('throws for invalid input %o, %s', (size, maxEdge) => {
        expect(() => fitWithin(size, maxEdge)).toThrow(RangeError);
    });
});
