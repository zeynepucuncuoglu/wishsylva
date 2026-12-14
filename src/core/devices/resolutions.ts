import type { Resolution } from './types';

/**
 * Screen resolutions shared by several devices, in portrait orientation
 * (width is the short side). Manufacturers often write the long side
 * first ("2532-by-1170", "2340 x 1080"); the profiles cite the source.
 */
function portrait(shortSide: number, longSide: number): Resolution {
    return { width: shortSide, height: longSide };
}

export const RES_720x1600 = portrait(720, 1600);
export const RES_750x1334 = portrait(750, 1334);
export const RES_828x1792 = portrait(828, 1792);
export const RES_1080x2340 = portrait(1080, 2340);
export const RES_1080x2342 = portrait(1080, 2342);
export const RES_1080x2364 = portrait(1080, 2364);
export const RES_1080x2392 = portrait(1080, 2392);
export const RES_1080x2400 = portrait(1080, 2400);
export const RES_1080x2424 = portrait(1080, 2424);
export const RES_1080x2520 = portrait(1080, 2520);
export const RES_1080x2640 = portrait(1080, 2640);
export const RES_1125x2436 = portrait(1125, 2436);
export const RES_1170x2532 = portrait(1170, 2532);
export const RES_1179x2556 = portrait(1179, 2556);
export const RES_1200x2670 = portrait(1200, 2670);
export const RES_1206x2622 = portrait(1206, 2622);
export const RES_1220x2656 = portrait(1220, 2656);
export const RES_1220x2712 = portrait(1220, 2712);
export const RES_1242x2688 = portrait(1242, 2688);
export const RES_1260x2736 = portrait(1260, 2736);
export const RES_1264x2780 = portrait(1264, 2780);
export const RES_1272x2772 = portrait(1272, 2772);
export const RES_1272x2800 = portrait(1272, 2800);
export const RES_1280x2772 = portrait(1280, 2772);
export const RES_1280x2856 = portrait(1280, 2856);
export const RES_1284x2778 = portrait(1284, 2778);
export const RES_1290x2796 = portrait(1290, 2796);
export const RES_1320x2868 = portrait(1320, 2868);
export const RES_1344x2992 = portrait(1344, 2992);
export const RES_1440x3088 = portrait(1440, 3088);
export const RES_1440x3120 = portrait(1440, 3120);
export const RES_1440x3168 = portrait(1440, 3168);
export const RES_1440x3200 = portrait(1440, 3200);
