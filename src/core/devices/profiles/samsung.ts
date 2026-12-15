import { PUNCH_HOLE_FRAME } from '../frames';
import {
    RES_1080x2340,
    RES_1080x2400,
    RES_1080x2520,
    RES_1080x2640,
    RES_1440x3088,
    RES_1440x3120,
    RES_1440x3200,
    RES_720x1600,
} from '../resolutions';
import type { DeviceProfile, Resolution } from '../types';
import { defineDevice } from './define';

/**
 * Galaxy phones, newest first within each series. Main-screen resolutions
 * as listed in Samsung's developer documentation (Galaxy Emulator Skin
 * pages), cross-checked against Samsung UK spec pages where available
 * (verified 2026-12-14). Flip models: main screen only (cover screens are
 * deferred). Fold models: the Fold7 cover screen only; inner screens and
 * the Fold8 (conflicting published values) are deferred.
 */
const SKIN = 'https://developer.samsung.com/galaxy-emulator-skin/';
const S_SERIES = `${SKIN}galaxy-s.html`;
const A_SERIES = `${SKIN}galaxy-a.html`;
const Z_SERIES = `${SKIN}galaxy-z.html`;

const galaxy = (
    id: string,
    name: string,
    resolution: Resolution,
    source: string,
) => defineDevice('samsung', id, name, resolution, PUNCH_HOLE_FRAME, source);

export const samsungDevices: readonly DeviceProfile[] = [
    galaxy('galaxy-s26-ultra', 'Galaxy S26 Ultra', RES_1440x3120, S_SERIES),
    galaxy('galaxy-s26-plus', 'Galaxy S26+', RES_1440x3120, S_SERIES),
    galaxy('galaxy-s26', 'Galaxy S26', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s26-fe', 'Galaxy S26 FE', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s25-ultra', 'Galaxy S25 Ultra', RES_1440x3120, S_SERIES),
    galaxy('galaxy-s25-edge', 'Galaxy S25 Edge', RES_1440x3120, S_SERIES),
    galaxy('galaxy-s25-plus', 'Galaxy S25+', RES_1440x3120, S_SERIES),
    galaxy('galaxy-s25', 'Galaxy S25', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s25-fe', 'Galaxy S25 FE', RES_1080x2340, S_SERIES),
    galaxy(
        'galaxy-s24-ultra',
        'Galaxy S24 Ultra',
        RES_1440x3120,
        'https://www.samsung.com/uk/support/mobile-devices/comparison-between-the-galaxy-s24-ultra-s24-plus-and-s24/',
    ),
    galaxy(
        'galaxy-s24-plus',
        'Galaxy S24+',
        RES_1440x3120,
        'https://www.samsung.com/uk/support/mobile-devices/comparison-between-the-galaxy-s24-ultra-s24-plus-and-s24/',
    ),
    galaxy(
        'galaxy-s24',
        'Galaxy S24',
        RES_1080x2340,
        'https://www.samsung.com/uk/support/mobile-devices/comparison-between-the-galaxy-s24-ultra-s24-plus-and-s24/',
    ),
    galaxy('galaxy-s24-fe', 'Galaxy S24 FE', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s23-ultra', 'Galaxy S23 Ultra', RES_1440x3088, S_SERIES),
    galaxy('galaxy-s23-plus', 'Galaxy S23+', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s23', 'Galaxy S23', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s23-fe', 'Galaxy S23 FE', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s22-ultra', 'Galaxy S22 Ultra', RES_1440x3088, S_SERIES),
    galaxy('galaxy-s22-plus', 'Galaxy S22+', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s22', 'Galaxy S22', RES_1080x2340, S_SERIES),
    galaxy('galaxy-s21-ultra', 'Galaxy S21 Ultra', RES_1440x3200, S_SERIES),
    galaxy('galaxy-s21-plus', 'Galaxy S21+', RES_1080x2400, S_SERIES),
    galaxy('galaxy-s21', 'Galaxy S21', RES_1080x2400, S_SERIES),
    galaxy('galaxy-s21-fe', 'Galaxy S21 FE', RES_1080x2400, S_SERIES),

    galaxy('galaxy-a57-5g', 'Galaxy A57 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a37-5g', 'Galaxy A37 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a27-5g', 'Galaxy A27 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a18', 'Galaxy A18', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a17-5g', 'Galaxy A17 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a08', 'Galaxy A08', RES_720x1600, A_SERIES),
    galaxy('galaxy-a07', 'Galaxy A07', RES_720x1600, A_SERIES),
    galaxy('galaxy-a56-5g', 'Galaxy A56 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a36-5g', 'Galaxy A36 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a26-5g', 'Galaxy A26 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a16-5g', 'Galaxy A16 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a06', 'Galaxy A06', RES_720x1600, A_SERIES),
    galaxy('galaxy-a55-5g', 'Galaxy A55 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a35-5g', 'Galaxy A35 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a25-5g', 'Galaxy A25 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a15-5g', 'Galaxy A15 5G', RES_1080x2340, A_SERIES),
    galaxy('galaxy-a05s', 'Galaxy A05s', RES_1080x2400, A_SERIES),
    galaxy('galaxy-a05', 'Galaxy A05', RES_720x1600, A_SERIES),

    galaxy('galaxy-z-flip8', 'Galaxy Z Flip8', RES_1080x2520, Z_SERIES),
    galaxy('galaxy-z-flip7', 'Galaxy Z Flip7', RES_1080x2520, Z_SERIES),
    galaxy('galaxy-z-flip7-fe', 'Galaxy Z Flip7 FE', RES_1080x2640, Z_SERIES),
    galaxy('galaxy-z-flip6', 'Galaxy Z Flip6', RES_1080x2640, Z_SERIES),
    galaxy('galaxy-z-flip5', 'Galaxy Z Flip5', RES_1080x2640, Z_SERIES),
    galaxy('galaxy-z-flip4', 'Galaxy Z Flip4', RES_1080x2640, Z_SERIES),
    galaxy(
        'galaxy-z-fold7-cover',
        'Galaxy Z Fold7 (cover screen)',
        RES_1080x2520,
        // Samsung's spec pages render the cover screen only with JavaScript;
        // the official launch release lists it: "(2520 x 1080, 21:9)".
        'https://news.samsung.com/us/samsung-galaxy-z-fold7-raising-the-bar-for-smartphones/',
    ),
];
