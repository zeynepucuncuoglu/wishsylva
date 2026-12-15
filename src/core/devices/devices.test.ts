import { describe, expect, it } from 'vitest';
import { getDeviceGeometry } from '../coordinates/deviceSpace';
import {
    CUSTOM_MAX_PIXELS,
    customDeviceId,
    isCustomDeviceId,
    parseCustomDevice,
    validateCustomSize,
} from './custom';
import { bodyDecorations, screenDecorations } from './decorations';
import {
    APPLE_HOME_BUTTON_FRAME,
    APPLE_ISLAND_FRAME,
    APPLE_NOTCH_FRAME,
    PLAIN_FRAME,
    PUNCH_HOLE_FRAME,
} from './frames';
import { iphone12 } from './profiles/iphone12';
import { deviceBrands, deviceProfiles, getDeviceById } from './registry';
import { searchDevices } from './search';
import type { DeviceProfile } from './types';

function ids(groups: ReturnType<typeof searchDevices>): string[] {
    return groups.flatMap((group) => group.devices.map((d) => d.id));
}

describe('device registry by brand', () => {
    it('keeps the iphone-12 id and values that saved projects use', () => {
        const device = getDeviceById('iphone-12');
        expect(device).toBe(iphone12);
        expect(device?.displayName).toBe('iPhone 12');
        expect(device?.resolution).toEqual({ width: 1170, height: 2532 });
        expect(device?.frame.screenRect).toEqual({
            x: 0.048,
            y: 0.0235,
            width: 0.904,
            height: 0.953,
        });
        expect(device?.frame.screenCornerRadius).toBe(0.121);
        expect(device?.frame.bodyCornerRadius).toBeUndefined();
        // Same derived geometry as before the device expansion.
        const geometry = getDeviceGeometry(iphone12);
        expect(geometry.frameCornerRadius).toBeCloseTo(
            0.121 + Math.min(0.048 / 0.904, (0.0235 * 2532) / 1170 / 0.953),
            12,
        );
    });

    it('puts every device in the group of its brand', () => {
        for (const group of deviceBrands) {
            expect(group.devices.length).toBeGreaterThan(0);
            for (const device of group.devices) {
                expect(device.brand).toBe(group.brand);
            }
        }
        expect(deviceProfiles.length).toBe(
            deviceBrands.reduce((n, group) => n + group.devices.length, 0),
        );
    });

    it('has unique ids and unique display names', () => {
        const idList = deviceProfiles.map((d) => d.id);
        expect(new Set(idList).size).toBe(idList.length);
        const names = deviceProfiles.map((d) => d.displayName);
        expect(new Set(names).size).toBe(names.length);
    });

    it('uses stable lowercase ids that never collide with custom sizes', () => {
        for (const device of deviceProfiles) {
            expect(device.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
            expect(isCustomDeviceId(device.id)).toBe(false);
        }
    });

    it('cites an official https source for every profile', () => {
        const officialHosts = [
            'apple.com',
            'samsung.com',
            'google.com',
            'mi.com',
            // POCO is a Xiaomi brand; po.co is its official site.
            'po.co',
            'oneplus.com',
        ];
        for (const device of deviceProfiles) {
            expect(device.source).not.toBeNull();
            const url = new URL(device.source!);
            expect(url.protocol).toBe('https:');
            expect(
                officialHosts.some(
                    (host) =>
                        url.hostname === host ||
                        url.hostname.endsWith(`.${host}`),
                ),
                `${device.id}: ${device.source}`,
            ).toBe(true);
        }
    });

    it('stores every resolution in portrait, within the export limit', () => {
        for (const device of deviceProfiles) {
            const { width, height } = device.resolution;
            expect(Number.isInteger(width) && Number.isInteger(height)).toBe(
                true,
            );
            expect(height).toBeGreaterThan(width);
            expect(width * height).toBeLessThanOrEqual(CUSTOM_MAX_PIXELS);
            // Registry devices also satisfy the custom-size rules.
            expect(validateCustomSize(device.resolution)).toBeNull();
        }
    });

    it('resolves every registry id back to its profile', () => {
        for (const device of deviceProfiles) {
            expect(getDeviceById(device.id)).toBe(device);
        }
    });

    it.each([
        ['iphone-17-pro-max', 1320, 2868],
        ['iphone-se-3', 750, 1334],
        ['iphone-13-mini', 1080, 2340],
        ['pixel-7', 1080, 2400],
        ['pixel-7-pro', 1440, 3120],
        ['galaxy-s24-ultra', 1440, 3120],
        ['galaxy-a06', 720, 1600],
    ])('has the published resolution for %s', (id, width, height) => {
        const device = getDeviceById(id);
        expect(device, id).toBeDefined();
        expect(device?.resolution).toEqual({ width, height });
    });
});

describe('frame templates', () => {
    const templates = {
        APPLE_NOTCH_FRAME,
        APPLE_ISLAND_FRAME,
        APPLE_HOME_BUTTON_FRAME,
        PUNCH_HOLE_FRAME,
        PLAIN_FRAME,
    };

    it.each(Object.entries(templates))(
        '%s keeps the screen at the exact export aspect ratio',
        (_name, frame) => {
            for (const resolution of [
                { width: 750, height: 1334 },
                { width: 1080, height: 2640 },
                { width: 1440, height: 3200 },
                { width: 1000, height: 1000 },
                { width: 1000, height: 3000 },
            ]) {
                const profile: DeviceProfile = {
                    id: 'test',
                    displayName: 'Test',
                    brand: 'custom',
                    resolution,
                    frame,
                    source: null,
                };
                const geometry = getDeviceGeometry(profile);
                expect(geometry.screen).toEqual({
                    x: 0,
                    y: 0,
                    width: 1,
                    height: resolution.height / resolution.width,
                });
                // The body contains the screen.
                expect(geometry.frame.x).toBeLessThan(0);
                expect(geometry.frame.y).toBeLessThan(0);
                expect(geometry.frame.x + geometry.frame.width).toBeGreaterThan(
                    1,
                );
                expect(
                    geometry.frame.y + geometry.frame.height,
                ).toBeGreaterThan(geometry.screen.height);
            }
        },
    );
});

describe('decorations', () => {
    function geometryFor(id: string) {
        const device = getDeviceById(id);
        if (device === undefined) throw new Error(id);
        return getDeviceGeometry(device);
    }

    it('places notch, island and camera hole inside the top of the screen', () => {
        for (const id of ['iphone-12', 'iphone-15-pro', 'pixel-9']) {
            const geometry = geometryFor(id);
            const shapes = screenDecorations(geometry.cutout, geometry);
            expect(shapes).toHaveLength(1);
            const shape = shapes[0]!;
            const [left, top, right, bottom] =
                shape.kind === 'rect'
                    ? [
                          shape.x,
                          shape.y,
                          shape.x + shape.width,
                          shape.y + shape.height,
                      ]
                    : [
                          shape.x - shape.radius,
                          shape.y - shape.radius,
                          shape.x + shape.radius,
                          shape.y + shape.radius,
                      ];
            expect(left).toBeGreaterThan(0);
            expect(right).toBeLessThan(1);
            expect(top).toBeGreaterThanOrEqual(0);
            expect(bottom).toBeLessThan(0.2);
            // Horizontally centered.
            expect((left + right) / 2).toBeCloseTo(0.5, 9);
        }
    });

    it('draws the Home button on the body below the screen', () => {
        const geometry = geometryFor('iphone-se-3');
        expect(screenDecorations(geometry.cutout, geometry)).toEqual([]);
        const [button] = bodyDecorations(geometry.cutout, geometry);
        expect(button?.kind).toBe('circle');
        if (button?.kind !== 'circle') return;
        expect(button.outline).toBe(true);
        expect(button.y - button.radius).toBeGreaterThan(
            geometry.screen.height,
        );
        expect(button.y + button.radius).toBeLessThan(
            geometry.frame.y + geometry.frame.height,
        );
    });

    it('has no decorations for custom sizes', () => {
        const device = parseCustomDevice('custom-1000x2000')!;
        const geometry = getDeviceGeometry(device);
        expect(screenDecorations(geometry.cutout, geometry)).toEqual([]);
        expect(bodyDecorations(geometry.cutout, geometry)).toEqual([]);
    });
});

describe('custom sizes', () => {
    it.each([
        [{ width: 320, height: 320 }, null],
        [{ width: 1080, height: 2400 }, null],
        [{ width: 1366, height: 4096 }, null],
        [{ width: 2048, height: 4096 }, null],
        [{ width: 2100, height: 4096 }, 'too-many-pixels'],
        [{ width: 2898, height: 2898 }, null],
        [{ width: 2899, height: 2899 }, 'too-many-pixels'],
        [{ width: 319, height: 900 }, 'too-small'],
        [{ width: 1000, height: 4097 }, 'too-large'],
        [{ width: 2400, height: 1080 }, 'landscape'],
        [{ width: 400, height: 1201 }, 'too-tall'],
        [{ width: 400, height: 1200 }, null],
        [{ width: 1080.5, height: 2400 }, 'not-integer'],
        [{ width: Number.NaN, height: 2400 }, 'not-integer'],
        [{ width: Infinity, height: 2400 }, 'not-integer'],
    ])('validates %o as %s', (size, problem) => {
        expect(validateCustomSize(size)).toBe(problem);
    });

    it('round-trips a custom size through its id', () => {
        const id = customDeviceId({ width: 1080, height: 2400 });
        expect(id).toBe('custom-1080x2400');
        const device = getDeviceById(id);
        expect(device).toMatchObject({
            id,
            brand: 'custom',
            displayName: 'Custom size (1080 × 2400)',
            resolution: { width: 1080, height: 2400 },
            source: null,
        });
    });

    it.each([
        'custom-',
        'custom-1080',
        'custom-1080x',
        'custom-x2400',
        'custom-1080X2400',
        'custom-01080x2400',
        'custom-1080x02400',
        'custom-1080x2400 ',
        ' custom-1080x2400',
        'custom-1080x2400x1',
        'custom--1080x2400',
        'custom-1080.5x2400',
        'custom-1e3x2400',
        'custom-0x0',
        'custom-99999x99999',
        'custom-10000x20000',
        'custom-2400x1080',
        'custom-319x900',
        'custom-400x1201',
        'custom-2100x4096',
        'custom-1080x2400\n',
        'CUSTOM-1080x2400',
    ])('rejects the stored id %j', (id) => {
        expect(parseCustomDevice(id)).toBeUndefined();
        expect(getDeviceById(id)).toBeUndefined();
    });
});

describe('device search', () => {
    it('matches everything for an empty query', () => {
        expect(ids(searchDevices(deviceBrands, '  '))).toEqual(
            deviceProfiles.map((d) => d.id),
        );
    });

    it('matches models across brands, ignoring case, spaces and punctuation', () => {
        expect(ids(searchDevices(deviceBrands, 'pixel9'))).toEqual(
            ids(searchDevices(deviceBrands, 'Pixel 9')),
        );
        expect(ids(searchDevices(deviceBrands, 's25 ultra'))).toEqual([
            'galaxy-s25-ultra',
        ]);
        const pro = searchDevices(deviceBrands, '15 pro');
        const brands = pro.map((g) => g.brand);
        expect(brands).toContain('apple');
        expect(ids(pro)).toContain('iphone-15-pro');
    });

    it('does not match short model numbers against resolution digits', () => {
        // Pixel 11 Pro XL is 1344 × 2992: the "9" must not match it.
        expect(ids(searchDevices(deviceBrands, 'Pixel 9'))).toEqual([
            'pixel-9-pro-xl',
            'pixel-9-pro',
            'pixel-9',
            'pixel-9a',
            'pixel-9-pro-fold-outer',
        ]);
    });

    it.each(['1080x2400', '1080 x 2400', '1080 × 2400', '1080×2400'])(
        'finds devices by resolution %j',
        (query) => {
            const found = searchDevices(deviceBrands, query);
            expect(found.length).toBeGreaterThan(1);
            for (const group of found) {
                for (const device of group.devices) {
                    expect(device.resolution).toEqual({
                        width: 1080,
                        height: 2400,
                    });
                }
            }
        },
    );

    it('finds devices by one side of the resolution', () => {
        const found = ids(searchDevices(deviceBrands, '3120'));
        expect(found).toContain('pixel-7-pro');
        expect(found).toContain('galaxy-s24-ultra');
    });

    it('returns no groups when nothing matches', () => {
        expect(searchDevices(deviceBrands, 'nokia 3310')).toEqual([]);
    });
});
