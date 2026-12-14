import { describe, expect, it } from 'vitest';
import { getFrameAspectRatio, getScreenAspectRatio } from './geometry';
import { deviceProfiles, getDeviceById } from './registry';

describe('Device Registry', () => {
    it('should have positive integer resolutions for every device', () => {
        for (const device of deviceProfiles) {
            expect(Number.isInteger(device.resolution.width)).toBe(true);
            expect(device.resolution.width).toBeGreaterThan(0);

            expect(Number.isInteger(device.resolution.height)).toBe(true);
            expect(device.resolution.height).toBeGreaterThan(0);
        }
    });

    it('should have a valid screen rectangle for every device', () => {
        for (const device of deviceProfiles) {
            const rect = device.frame.screenRect;
            expect(rect.x).toBeGreaterThanOrEqual(0);

            expect(rect.y).toBeGreaterThanOrEqual(0);

            expect(rect.width).toBeGreaterThan(0);

            expect(rect.height).toBeGreaterThan(0);

            const rightBoundary = rect.x + rect.width;
            expect(rightBoundary).toBeLessThanOrEqual(1);

            const bottomBoundary = rect.y + rect.height;
            expect(bottomBoundary).toBeLessThanOrEqual(1);
        }
    });

    it('should have unique device IDs', () => {
        //extract all device ids using maps
        const ids = deviceProfiles.map((device) => device.id);
        const uniqueIds = new Set(ids);

        expect(uniqueIds.size).toEqual(ids.length);
    });

    it('should contain at least one device profile', () => {
        expect(deviceProfiles.length).toBeGreaterThan(0);
    });

    it('should return the correct profile for a known ID', () => {
        const device = getDeviceById('iphone-12');
        expect(device).toBeDefined();
        expect(device?.id).toBe('iphone-12');
    });

    it('should return undefined for unknown ID', () => {
        const device = getDeviceById('unkown-id');
        expect(device).toBeUndefined();
    });

    it('should match the official iPhone 12 resolution', () => {
        const device = getDeviceById('iphone-12');

        // Check the exact width
        expect(device?.resolution.width).toBe(1170);
        // Check the exact height
        expect(device?.resolution.height).toBe(2532);
    });

    it('should have a screen corner radius below half the screen width', () => {
        for (const device of deviceProfiles) {
            expect(device.frame.screenCornerRadius).toBeGreaterThanOrEqual(0);
            expect(device.frame.screenCornerRadius).toBeLessThan(0.5);
        }
    });

    it('should derive a screen rectangle with the exact screen aspect ratio', () => {
        for (const device of deviceProfiles) {
            const { screenRect } = device.frame;
            const frameAspect = getFrameAspectRatio(device);
            const screenAspect =
                (screenRect.width * frameAspect) / screenRect.height;
            expect(screenAspect).toBeCloseTo(getScreenAspectRatio(device), 10);
        }
    });

    it('should approximate the physical iPhone 12 body proportions', () => {
        const device = getDeviceById('iphone-12');
        expect(device).toBeDefined();
        if (device === undefined) return;
        // Apple: 71.5 mm × 146.7 mm.
        expect(getFrameAspectRatio(device)).toBeCloseTo(71.5 / 146.7, 2);
    });
});
