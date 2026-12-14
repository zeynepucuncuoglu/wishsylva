import type { DeviceFrame } from './types';

/**
 * Shared device body templates. Approximate: manufacturers publish screen
 * resolutions, not bezel, corner or cutout geometry, so these are visual
 * aids for the editor only. They never affect the exported wallpaper.
 */

/** Face ID iPhones with a notch (iPhone 11 to 14, 16e, 17e). */
export const APPLE_NOTCH_FRAME = {
    screenRect: { x: 0.048, y: 0.0235, width: 0.904, height: 0.953 },
    screenCornerRadius: 0.121,
    cutout: 'notch',
} as const satisfies DeviceFrame;

/** iPhones with the Dynamic Island. */
export const APPLE_ISLAND_FRAME = {
    screenRect: { x: 0.045, y: 0.021, width: 0.91, height: 0.958 },
    screenCornerRadius: 0.14,
    cutout: 'dynamic-island',
} as const satisfies DeviceFrame;

/** iPhone SE: tall top and bottom bezels, square screen corners. */
export const APPLE_HOME_BUTTON_FRAME = {
    screenRect: { x: 0.066, y: 0.1245, width: 0.868, height: 0.751 },
    screenCornerRadius: 0,
    bodyCornerRadius: 0.17,
    cutout: 'home-button',
} as const satisfies DeviceFrame;

/** Android phones with a centered front camera hole. */
export const PUNCH_HOLE_FRAME = {
    screenRect: { x: 0.03, y: 0.015, width: 0.94, height: 0.97 },
    screenCornerRadius: 0.08,
    cutout: 'punch-hole',
} as const satisfies DeviceFrame;

/** Custom sizes: a plain body, no cutout. */
export const PLAIN_FRAME = {
    screenRect: { x: 0.04, y: 0.02, width: 0.92, height: 0.96 },
    screenCornerRadius: 0.06,
    cutout: 'none',
} as const satisfies DeviceFrame;
