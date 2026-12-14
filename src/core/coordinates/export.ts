/**
 * EXPORT SPACE: physical pixels of the exported wallpaper
 * (0..resolution.width × 0..resolution.height).
 *
 * Device space and export space differ only by a uniform scale, because the
 * device unit is one screen width:
 *   export = device * resolution.width
 */
import type { DeviceProfile } from '../devices/types';
import type { Point } from './view';

/** Export pixels per device unit. */
export function getExportScale(profile: DeviceProfile): number {
    return profile.resolution.width;
}

export function deviceToExport(point: Point, profile: DeviceProfile): Point {
    const scale = getExportScale(profile);
    return { x: point.x * scale, y: point.y * scale };
}

export function exportToDevice(point: Point, profile: DeviceProfile): Point {
    const scale = getExportScale(profile);
    return { x: point.x / scale, y: point.y / scale };
}
