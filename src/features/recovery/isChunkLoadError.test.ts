import { describe, expect, it } from 'vitest';
import { isChunkLoadError } from './isChunkLoadError';

describe('isChunkLoadError', () => {
    it.each([
        'Failed to fetch dynamically imported module: https://example.com/assets/EditorPage-abc.js',
        'error loading dynamically imported module: https://example.com/assets/EditorPage-abc.js',
        'Importing a module script failed.',
        'Unable to preload CSS for /assets/EditorPage-abc.css',
    ])('recognizes "%s"', (message) => {
        expect(isChunkLoadError(new TypeError(message))).toBe(true);
    });

    it('does not treat other errors as chunk load failures', () => {
        expect(isChunkLoadError(new TypeError('x is not a function'))).toBe(
            false,
        );
        expect(
            isChunkLoadError('Failed to fetch dynamically imported module'),
        ).toBe(false);
        expect(isChunkLoadError(undefined)).toBe(false);
    });
});
