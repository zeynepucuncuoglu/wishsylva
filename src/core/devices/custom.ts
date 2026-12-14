import { PLAIN_FRAME } from './frames';
import type { DeviceProfile, Resolution } from './types';

/**
 * Custom wallpaper sizes, for phones that are not in the registry.
 *
 * The size is stored in the device id (`custom-1080x2400`), so projects
 * need no extra field. Ids from storage are parsed strictly and checked
 * against the same limits as user input, before any canvas is created.
 *
 * The limits keep the export canvas (4 bytes per pixel) at most about
 * 34 MB. They do not guarantee that a memory-constrained browser can
 * export: see RELEASE_CHECKLIST.md.
 */
export const CUSTOM_MIN_SIDE_PX = 320;
export const CUSTOM_MAX_SIDE_PX = 4096;
/** Height divided by width. Portrait or square only. */
export const CUSTOM_MAX_ASPECT = 3;
export const CUSTOM_MAX_PIXELS = 8_400_000;

const CUSTOM_ID_PREFIX = 'custom-';
const CUSTOM_ID_PATTERN = /^custom-([1-9][0-9]{2,3})x([1-9][0-9]{2,3})$/;

export type CustomSizeProblem =
    | 'not-integer'
    | 'too-small'
    | 'too-large'
    | 'landscape'
    | 'too-tall'
    | 'too-many-pixels';

/** Null when the size is allowed; otherwise the first problem found. */
export function validateCustomSize(size: Resolution): CustomSizeProblem | null {
    const { width, height } = size;
    if (!Number.isInteger(width) || !Number.isInteger(height)) {
        return 'not-integer';
    }
    if (width < CUSTOM_MIN_SIDE_PX || height < CUSTOM_MIN_SIDE_PX) {
        return 'too-small';
    }
    if (width > CUSTOM_MAX_SIDE_PX || height > CUSTOM_MAX_SIDE_PX) {
        return 'too-large';
    }
    if (width > height) {
        return 'landscape';
    }
    if (height > width * CUSTOM_MAX_ASPECT) {
        return 'too-tall';
    }
    if (width * height > CUSTOM_MAX_PIXELS) {
        return 'too-many-pixels';
    }
    return null;
}

export function describeCustomSizeProblem(problem: CustomSizeProblem): string {
    switch (problem) {
        case 'not-integer':
            return 'Enter whole numbers of pixels.';
        case 'too-small':
            return `Each side must be at least ${CUSTOM_MIN_SIDE_PX} pixels.`;
        case 'too-large':
            return `Each side can be at most ${CUSTOM_MAX_SIDE_PX} pixels.`;
        case 'landscape':
            return 'Use a portrait size: the height must be at least the width.';
        case 'too-tall':
            return `The height can be at most ${CUSTOM_MAX_ASPECT} times the width.`;
        case 'too-many-pixels':
            return `The size can be at most ${(CUSTOM_MAX_PIXELS / 1_000_000).toFixed(1)} megapixels (width × height).`;
    }
}

export function customDeviceId(size: Resolution): string {
    return `${CUSTOM_ID_PREFIX}${size.width}x${size.height}`;
}

export function isCustomDeviceId(id: string): boolean {
    return id.startsWith(CUSTOM_ID_PREFIX);
}

/** The custom profile for an id, or undefined if the id is not valid. */
export function parseCustomDevice(id: string): DeviceProfile | undefined {
    const match = CUSTOM_ID_PATTERN.exec(id);
    if (match === null) {
        return undefined;
    }
    const resolution = { width: Number(match[1]), height: Number(match[2]) };
    if (validateCustomSize(resolution) !== null) {
        return undefined;
    }
    return {
        id,
        displayName: `Custom size (${resolution.width} × ${resolution.height})`,
        brand: 'custom',
        resolution,
        frame: PLAIN_FRAME,
        source: null,
    };
}
