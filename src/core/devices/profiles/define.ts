import type {
    DeviceBrand,
    DeviceFrame,
    DeviceProfile,
    Resolution,
} from '../types';

/** Builds a profile; keeps the per-brand lists short and uniform. */
export function defineDevice(
    brand: DeviceBrand,
    id: string,
    displayName: string,
    resolution: Resolution,
    frame: DeviceFrame,
    source: string,
): DeviceProfile {
    return { id, displayName, brand, resolution, frame, source };
}
