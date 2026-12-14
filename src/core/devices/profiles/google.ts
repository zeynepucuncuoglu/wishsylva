import { PUNCH_HOLE_FRAME } from '../frames';
import {
    RES_1080x2342,
    RES_1080x2364,
    RES_1080x2400,
    RES_1080x2424,
    RES_1280x2856,
    RES_1344x2992,
    RES_1440x3120,
} from '../resolutions';
import type { DeviceProfile, Resolution } from '../types';
import { defineDevice } from './define';

/**
 * Pixel phones, newest first. Resolutions as stated on Google's Pixel
 * hardware tech specs page (verified 2026-12-13), which writes the short
 * side first ("1080 x 2424"). Foldables: outer screen only; inner screens
 * are deferred.
 */
const SPECS = 'https://support.google.com/pixelphone/answer/7158570';

const pixel = (id: string, name: string, resolution: Resolution) =>
    defineDevice('google', id, name, resolution, PUNCH_HOLE_FRAME, SPECS);

export const googleDevices: readonly DeviceProfile[] = [
    pixel('pixel-11-pro-xl', 'Pixel 11 Pro XL', RES_1344x2992),
    pixel('pixel-11-pro', 'Pixel 11 Pro', RES_1280x2856),
    pixel('pixel-11', 'Pixel 11', RES_1080x2424),
    pixel(
        'pixel-11-pro-fold-outer',
        'Pixel 11 Pro Fold (outer screen)',
        RES_1080x2342,
    ),
    pixel('pixel-10-pro-xl', 'Pixel 10 Pro XL', RES_1344x2992),
    pixel('pixel-10-pro', 'Pixel 10 Pro', RES_1280x2856),
    pixel('pixel-10', 'Pixel 10', RES_1080x2424),
    pixel('pixel-10a', 'Pixel 10a', RES_1080x2424),
    pixel(
        'pixel-10-pro-fold-outer',
        'Pixel 10 Pro Fold (outer screen)',
        RES_1080x2364,
    ),
    pixel('pixel-9-pro-xl', 'Pixel 9 Pro XL', RES_1344x2992),
    pixel('pixel-9-pro', 'Pixel 9 Pro', RES_1280x2856),
    pixel('pixel-9', 'Pixel 9', RES_1080x2424),
    pixel('pixel-9a', 'Pixel 9a', RES_1080x2424),
    pixel(
        'pixel-9-pro-fold-outer',
        'Pixel 9 Pro Fold (outer screen)',
        RES_1080x2424,
    ),
    pixel('pixel-8-pro', 'Pixel 8 Pro', RES_1344x2992),
    pixel('pixel-8', 'Pixel 8', RES_1080x2400),
    pixel('pixel-8a', 'Pixel 8a', RES_1080x2400),
    pixel('pixel-7-pro', 'Pixel 7 Pro', RES_1440x3120),
    pixel('pixel-7', 'Pixel 7', RES_1080x2400),
    pixel('pixel-7a', 'Pixel 7a', RES_1080x2400),
];
