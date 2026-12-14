import {
    APPLE_HOME_BUTTON_FRAME,
    APPLE_ISLAND_FRAME,
    APPLE_NOTCH_FRAME,
} from '../frames';
import {
    RES_1080x2340,
    RES_1125x2436,
    RES_1170x2532,
    RES_1179x2556,
    RES_1206x2622,
    RES_1242x2688,
    RES_1260x2736,
    RES_1284x2778,
    RES_1290x2796,
    RES_1320x2868,
    RES_750x1334,
    RES_828x1792,
} from '../resolutions';
import type { DeviceFrame, DeviceProfile, Resolution } from '../types';
import { defineDevice } from './define';
import { iphone12 } from './iphone12';

/**
 * iPhone models, newest first. Resolutions as stated on Apple's Tech
 * Specs pages (verified 2026-12-13). Apple writes the long side first
 * ("2532-by-1170-pixel resolution"). Models whose page lists the Dynamic
 * Island use the island frame; other Face ID models use the notch frame.
 * Not included: iPhone Duo (folding; the orientation of its published
 * resolutions is ambiguous).
 */
const SUPPORT = 'https://support.apple.com/en-us/';

const iphone = (
    id: string,
    name: string,
    resolution: Resolution,
    frame: DeviceFrame,
    source: string,
) => defineDevice('apple', id, name, resolution, frame, source);

const SPECS_18_PRO = 'https://www.apple.com/iphone-18-pro/specs/';

export const appleDevices: readonly DeviceProfile[] = [
    iphone(
        'iphone-18-pro-max',
        'iPhone 18 Pro Max',
        RES_1320x2868,
        APPLE_ISLAND_FRAME,
        SPECS_18_PRO,
    ),
    iphone(
        'iphone-18-pro',
        'iPhone 18 Pro',
        RES_1206x2622,
        APPLE_ISLAND_FRAME,
        SPECS_18_PRO,
    ),
    iphone(
        'iphone-air',
        'iPhone Air',
        RES_1260x2736,
        APPLE_ISLAND_FRAME,
        'https://www.apple.com/iphone-air/specs/',
    ),
    iphone(
        'iphone-17-pro-max',
        'iPhone 17 Pro Max',
        RES_1320x2868,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}125091`,
    ),
    iphone(
        'iphone-17-pro',
        'iPhone 17 Pro',
        RES_1206x2622,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}125090`,
    ),
    iphone(
        'iphone-17',
        'iPhone 17',
        RES_1206x2622,
        APPLE_ISLAND_FRAME,
        'https://www.apple.com/iphone-17/specs/',
    ),
    iphone(
        'iphone-17e',
        'iPhone 17e',
        RES_1170x2532,
        APPLE_NOTCH_FRAME,
        'https://www.apple.com/iphone-17e/specs/',
    ),
    iphone(
        'iphone-16e',
        'iPhone 16e',
        RES_1170x2532,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}122208`,
    ),
    iphone(
        'iphone-16-pro-max',
        'iPhone 16 Pro Max',
        RES_1320x2868,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}121032`,
    ),
    iphone(
        'iphone-16-pro',
        'iPhone 16 Pro',
        RES_1206x2622,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}121031`,
    ),
    iphone(
        'iphone-16-plus',
        'iPhone 16 Plus',
        RES_1290x2796,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}121030`,
    ),
    iphone(
        'iphone-16',
        'iPhone 16',
        RES_1179x2556,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}121029`,
    ),
    iphone(
        'iphone-15-pro-max',
        'iPhone 15 Pro Max',
        RES_1290x2796,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}111828`,
    ),
    iphone(
        'iphone-15-pro',
        'iPhone 15 Pro',
        RES_1179x2556,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}111829`,
    ),
    iphone(
        'iphone-15-plus',
        'iPhone 15 Plus',
        RES_1290x2796,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}111830`,
    ),
    iphone(
        'iphone-15',
        'iPhone 15',
        RES_1179x2556,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}111831`,
    ),
    iphone(
        'iphone-14-pro-max',
        'iPhone 14 Pro Max',
        RES_1290x2796,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}111846`,
    ),
    iphone(
        'iphone-14-pro',
        'iPhone 14 Pro',
        RES_1179x2556,
        APPLE_ISLAND_FRAME,
        `${SUPPORT}111849`,
    ),
    iphone(
        'iphone-14-plus',
        'iPhone 14 Plus',
        RES_1284x2778,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111854`,
    ),
    iphone(
        'iphone-14',
        'iPhone 14',
        RES_1170x2532,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111850`,
    ),
    iphone(
        'iphone-13-pro-max',
        'iPhone 13 Pro Max',
        RES_1284x2778,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111870`,
    ),
    iphone(
        'iphone-13-pro',
        'iPhone 13 Pro',
        RES_1170x2532,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111871`,
    ),
    iphone(
        'iphone-13',
        'iPhone 13',
        RES_1170x2532,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111872`,
    ),
    iphone(
        'iphone-13-mini',
        'iPhone 13 mini',
        RES_1080x2340,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111873`,
    ),
    iphone(
        'iphone-12-pro-max',
        'iPhone 12 Pro Max',
        RES_1284x2778,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111874`,
    ),
    iphone(
        'iphone-12-pro',
        'iPhone 12 Pro',
        RES_1170x2532,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111875`,
    ),
    iphone12,
    iphone(
        'iphone-12-mini',
        'iPhone 12 mini',
        RES_1080x2340,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111877`,
    ),
    iphone(
        'iphone-se-3',
        'iPhone SE (3rd generation)',
        RES_750x1334,
        APPLE_HOME_BUTTON_FRAME,
        `${SUPPORT}111866`,
    ),
    iphone(
        'iphone-11-pro-max',
        'iPhone 11 Pro Max',
        RES_1242x2688,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111878`,
    ),
    iphone(
        'iphone-11-pro',
        'iPhone 11 Pro',
        RES_1125x2436,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111879`,
    ),
    iphone(
        'iphone-11',
        'iPhone 11',
        RES_828x1792,
        APPLE_NOTCH_FRAME,
        `${SUPPORT}111865`,
    ),
];
