import type { DeviceProfile } from '../types';

/**
 * The original profile: its id and values are stored in existing projects
 * and must not change.
 *
 * Frame geometry is derived from Apple's published dimensions:
 * body 71.5 × 146.7 mm; display 1170 × 2532 px at 460 ppi
 * (≈ 64.6 × 139.8 mm), centered. Screen corner radius ≈ 47.33 pt
 * (≈ 142 px of 1170 px width). Values are approximate and only affect the
 * editor's visual frame, not the export. The other notch iPhones share
 * this frame (APPLE_NOTCH_FRAME).
 */
export const iphone12 = {
    id: 'iphone-12',
    displayName: 'iPhone 12',
    brand: 'apple',
    resolution: {
        width: 1170,
        height: 2532,
    },
    frame: {
        screenRect: {
            x: 0.048,
            y: 0.0235,
            width: 0.904,
            height: 0.953,
        },
        screenCornerRadius: 0.121,
        cutout: 'notch',
    },
    source: 'https://support.apple.com/en-us/111876',
} as const satisfies DeviceProfile;
