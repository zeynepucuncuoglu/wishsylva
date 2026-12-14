/**
 * True when any pixel in RGBA data (e.g. ImageData.data) is not fully
 * opaque. Used to pick a lossless, alpha-capable format for working copies.
 */
export function hasTransparency(rgba: Uint8ClampedArray | Uint8Array): boolean {
    if (rgba.length % 4 !== 0) {
        throw new RangeError('RGBA data length must be a multiple of 4');
    }
    for (let alpha = 3; alpha < rgba.length; alpha += 4) {
        if (rgba[alpha] !== 255) {
            return true;
        }
    }
    return false;
}
