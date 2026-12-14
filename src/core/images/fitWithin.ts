import type { Size } from '../coordinates/types';

/**
 * Scales a size down so its longest edge is at most `maxEdge`, preserving
 * the aspect ratio. Never upscales. Results are whole pixels, at least 1.
 */
export function fitWithin(size: Size, maxEdge: number): Size {
    if (
        !Number.isInteger(size.width) ||
        !Number.isInteger(size.height) ||
        size.width <= 0 ||
        size.height <= 0
    ) {
        throw new RangeError('Size must have positive integer dimensions');
    }
    if (!Number.isInteger(maxEdge) || maxEdge <= 0) {
        throw new RangeError('maxEdge must be a positive integer');
    }

    const scale = Math.min(1, maxEdge / Math.max(size.width, size.height));
    if (scale === 1) {
        return { width: size.width, height: size.height };
    }
    return {
        width: Math.max(1, Math.round(size.width * scale)),
        height: Math.max(1, Math.round(size.height * scale)),
    };
}
