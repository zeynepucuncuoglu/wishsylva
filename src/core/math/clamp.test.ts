import { describe, it, expect } from 'vitest';
import { clamp } from './clamp';

describe('clamp', () => {
    it('should return the value if it is within the range', () => {
        expect(clamp(5, 0, 10)).toBe(5);
    });

    it('should return the minimum if the value is below the range', () => {
        expect(clamp(-5, 0, 10)).toBe(0);
    });

    it('should return the maximum if the value is above the range', () => {
        expect(clamp(11, 0, 10)).toBe(10);
    });
    it('should return the minimum if the value is the minimum boundary', () => {
        expect(clamp(0, 0, 10)).toBe(0);
    });
    it('should return the maximum if the value is the max boundary', () => {
        expect(clamp(10, 0, 10)).toBe(10);
    });
    it('should return the value if it is within a negative range', () => {
        expect(clamp(-7, -10, -5)).toBe(-7);
    });
    it('should return the boundary when min and max are equal', () => {
        expect(clamp(8, 5, 5)).toBe(5);
    });

    it('should throw a RangeError when min is greater than max', () => {
        expect(() => clamp(8, 10, 5)).toThrow(RangeError);
        expect(() => clamp(8, 10, 5)).toThrow(
            'Minimum cannot be greater than maximum',
        );
    });

    it('should throw a RangeError when value is NaN', () => {
        expect(() => clamp(NaN, 5, 10)).toThrow(RangeError);
        expect(() => clamp(NaN, 5, 10)).toThrow('Input cannot be NaN');
    });

    it('should throw a RangeError when min is NaN', () => {
        expect(() => clamp(2, NaN, 5)).toThrow(RangeError);
        expect(() => clamp(2, NaN, 5)).toThrow('Input cannot be NaN');
    });

    it('should throw a RangeError when max is NaN', () => {
        expect(() => clamp(12, 10, NaN)).toThrow(RangeError);
        expect(() => clamp(12, 10, NaN)).toThrow('Input cannot be NaN');
    });
});
