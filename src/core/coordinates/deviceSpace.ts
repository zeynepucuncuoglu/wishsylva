/**
 * DEVICE SPACE: the stable coordinate system for the wallpaper layout.
 *
 * - Origin: top-left corner of the device screen. y points down.
 * - Unit: one screen width (both axes use the same unit, so rotations and
 *   aspect ratios are preserved).
 * - The screen spans x ∈ [0, 1], y ∈ [0, screenHeight], where
 *   screenHeight = resolution.height / resolution.width.
 * - Anything outside that rectangle is "on the desk" next to the device and
 *   is not exported.
 *
 * Device space does not depend on the viewport, zoom or export resolution.
 * See view.ts (device ↔ workspace) and export.ts (device ↔ export pixels).
 */
import type { DeviceCutout, DeviceProfile } from '../devices/types';
import type { Rect } from './types';

export interface DeviceGeometry {
    /** The screen, in device units: { x: 0, y: 0, width: 1, height }. */
    readonly screen: Rect;
    /** The device body around the screen, in device units. */
    readonly frame: Rect;
    readonly screenCornerRadius: number;
    readonly frameCornerRadius: number;
    /** Editor-only decoration of this device (see devices/decorations). */
    readonly cutout: DeviceCutout;
}

export function getScreenHeight(profile: DeviceProfile): number {
    return profile.resolution.height / profile.resolution.width;
}

export function getDeviceGeometry(profile: DeviceProfile): DeviceGeometry {
    const screenHeight = getScreenHeight(profile);
    const { screenRect, screenCornerRadius, bodyCornerRadius, cutout } =
        profile.frame;

    const frameWidth = 1 / screenRect.width;
    const frameHeight = screenHeight / screenRect.height;
    const frame: Rect = {
        x: -screenRect.x * frameWidth,
        y: -screenRect.y * frameHeight,
        width: frameWidth,
        height: frameHeight,
    };

    const bezel = Math.min(-frame.x, -frame.y);
    return {
        screen: { x: 0, y: 0, width: 1, height: screenHeight },
        frame,
        screenCornerRadius,
        frameCornerRadius: bodyCornerRadius ?? screenCornerRadius + bezel,
        cutout: cutout ?? 'none',
    };
}
