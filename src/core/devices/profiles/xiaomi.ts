import { PUNCH_HOLE_FRAME } from '../frames';
import {
    RES_1080x2392,
    RES_1080x2400,
    RES_1200x2670,
    RES_1220x2656,
    RES_1220x2712,
    RES_1280x2772,
    RES_1440x3200,
} from '../resolutions';
import type { DeviceProfile, Resolution } from '../types';
import { defineDevice } from './define';

/**
 * Xiaomi, Redmi and POCO phones, newest first within each line.
 * Resolutions as stated on Xiaomi's official spec pages (the long side is
 * written first). POCO models cite POCO's official site, po.co, where the
 * values were read on 2026-12-15. See RELEASE_CHECKLIST.md for how each
 * value was verified.
 */
const SA = 'https://www.mi.com/sa-en/product/';
const UK = 'https://www.mi.com/uk/product/';
const POCO = 'https://www.po.co/global/product/';

const xiaomi = (
    id: string,
    name: string,
    resolution: Resolution,
    source: string,
) => defineDevice('xiaomi', id, name, resolution, PUNCH_HOLE_FRAME, source);

export const xiaomiDevices: readonly DeviceProfile[] = [
    xiaomi('xiaomi-17', 'Xiaomi 17', RES_1220x2656, `${SA}xiaomi-17/specs/`),
    xiaomi(
        'xiaomi-15t-pro',
        'Xiaomi 15T Pro',
        RES_1280x2772,
        `${SA}xiaomi-15t-pro/specs/`,
    ),
    xiaomi('xiaomi-15t', 'Xiaomi 15T', RES_1280x2772, `${SA}xiaomi-15t/specs/`),
    xiaomi(
        'xiaomi-15-ultra',
        'Xiaomi 15 Ultra',
        RES_1440x3200,
        `${UK}xiaomi-15-ultra/specs/`,
    ),
    xiaomi('xiaomi-15', 'Xiaomi 15', RES_1200x2670, `${UK}xiaomi-15/specs/`),
    xiaomi(
        'redmi-note-15',
        'Redmi Note 15',
        RES_1080x2392,
        `${UK}redmi-note-15/specs/`,
    ),
    xiaomi(
        'redmi-note-14-pro-5g',
        'Redmi Note 14 Pro 5G',
        RES_1220x2712,
        `${SA}redmi-note-14-pro-5g/specs/`,
    ),
    xiaomi(
        'redmi-note-14',
        'Redmi Note 14',
        RES_1080x2400,
        `${SA}redmi-note-14/specs/`,
    ),
    xiaomi('poco-f7', 'POCO F7', RES_1280x2772, `${POCO}poco-f7/specs/`),
    xiaomi(
        'poco-x7-pro',
        'POCO X7 Pro',
        RES_1220x2712,
        `${POCO}poco-x7-pro/specs/`,
    ),
    xiaomi('poco-x7', 'POCO X7', RES_1220x2712, `${POCO}poco-x7/specs/`),
];
