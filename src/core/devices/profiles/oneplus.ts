import { PUNCH_HOLE_FRAME } from '../frames';
import {
    RES_1264x2780,
    RES_1272x2772,
    RES_1272x2800,
    RES_1440x3168,
} from '../resolutions';
import type { DeviceProfile, Resolution } from '../types';
import { defineDevice } from './define';

/**
 * OnePlus phones, newest first. Resolutions as stated on OnePlus's
 * official spec pages (verified 2026-12-14; the long side is written
 * first).
 */
const oneplus = (
    id: string,
    name: string,
    resolution: Resolution,
    source: string,
) => defineDevice('oneplus', id, name, resolution, PUNCH_HOLE_FRAME, source);

export const oneplusDevices: readonly DeviceProfile[] = [
    oneplus(
        'oneplus-15',
        'OnePlus 15',
        RES_1272x2772,
        'https://www.oneplus.com/global/15/specs',
    ),
    oneplus(
        'oneplus-15r',
        'OnePlus 15R',
        RES_1272x2800,
        'https://www.oneplus.com/global/15r/specs',
    ),
    oneplus(
        'oneplus-13',
        'OnePlus 13',
        RES_1440x3168,
        'https://www.oneplus.com/uk/13/specs',
    ),
    oneplus(
        'oneplus-13r',
        'OnePlus 13R',
        RES_1264x2780,
        'https://www.oneplus.com/uk/13r/specs',
    ),
];
