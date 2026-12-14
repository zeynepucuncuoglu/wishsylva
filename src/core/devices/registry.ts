import { parseCustomDevice } from './custom';
import { appleDevices } from './profiles/apple';
import { googleDevices } from './profiles/google';
import { oneplusDevices } from './profiles/oneplus';
import { samsungDevices } from './profiles/samsung';
import { xiaomiDevices } from './profiles/xiaomi';
import type { DeviceBrand, DeviceProfile } from './types';

export interface DeviceBrandGroup {
    readonly brand: Exclude<DeviceBrand, 'custom'>;
    readonly name: string;
    readonly devices: readonly DeviceProfile[];
}

/** The registry, by brand. Every profile cites its official source. */
export const deviceBrands: readonly DeviceBrandGroup[] = [
    { brand: 'apple', name: 'Apple iPhone', devices: appleDevices },
    { brand: 'samsung', name: 'Samsung Galaxy', devices: samsungDevices },
    { brand: 'google', name: 'Google Pixel', devices: googleDevices },
    { brand: 'xiaomi', name: 'Xiaomi, Redmi, POCO', devices: xiaomiDevices },
    { brand: 'oneplus', name: 'OnePlus', devices: oneplusDevices },
];

export const deviceProfiles: readonly DeviceProfile[] = deviceBrands.flatMap(
    (group) => group.devices,
);

const byId = new Map(deviceProfiles.map((device) => [device.id, device]));

/**
 * The profile for a stored device id: a registry device or a valid custom
 * size. Undefined for unknown or invalid ids (the user chooses again).
 */
export function getDeviceById(id: string): DeviceProfile | undefined {
    return byId.get(id) ?? parseCustomDevice(id);
}
