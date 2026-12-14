import { describe, expect, it } from 'vitest';
import { getDeviceGeometry } from '../../core/coordinates/deviceSpace';
import { parseCustomDevice } from '../../core/devices/custom';
import { iphone12 } from '../../core/devices/profiles/iphone12';
import { deviceProfiles } from '../../core/devices/registry';
import { placementBounds } from '../../core/placements/geometry';
import { scatterAroundFrame } from '../../core/placements/scatter';
import { fitWorkspace, scatterArea } from './workspaceFit';

const geometry = getDeviceGeometry(iphone12);
const { frame } = geometry;
const frameCenterX = frame.x + frame.width / 2;

describe('scatterArea', () => {
    it('spans the free workspace on both sides of the device on desktop', () => {
        const size = { width: 1440, height: 840 };
        const area = scatterArea(geometry, size)!;

        expect(area.x).toBeLessThan(frame.x - 1);
        expect(area.x + area.width).toBeGreaterThan(frame.x + frame.width + 1);
        // Equal on both sides, so the device stays centered.
        expect(area.x + area.width / 2).toBeCloseTo(frameCenterX, 9);
        // The device fills the height, so the area matches it vertically.
        expect(area.y).toBeCloseTo(frame.y, 9);
        expect(area.height).toBeCloseTo(frame.height, 9);
    });

    it('keeps the phone as large as fitting it alone when content fills the area', () => {
        for (const size of [
            { width: 1440, height: 840 },
            { width: 1280, height: 660 },
        ]) {
            const phoneOnly = fitWorkspace(geometry, frame, size);
            const filled = fitWorkspace(
                geometry,
                scatterArea(geometry, size)!,
                size,
            );
            expect(filled.scale).toBeCloseTo(phoneOnly.scale, 6);
        }
    });

    it('includes the room above and below the device on a portrait phone', () => {
        const size = { width: 390, height: 694 };
        const area = scatterArea(geometry, size)!;
        expect(area.y).toBeLessThan(frame.y - 0.2);
        expect(area.y + area.height).toBeGreaterThan(
            frame.y + frame.height + 0.2,
        );
        expect(area.x + area.width / 2).toBeCloseTo(frameCenterX, 9);
    });

    it('is undefined before the workspace has a size', () => {
        expect(scatterArea(geometry, { width: 0, height: 0 })).toBeUndefined();
    });
});

describe('fitWorkspace', () => {
    it('keeps the device centered when content extends to one side only', () => {
        const size = { width: 1000, height: 800 };
        const content = {
            x: frame.x - 2,
            y: frame.y,
            width: frame.width + 2,
            height: frame.height,
        };
        const view = fitWorkspace(geometry, content, size);
        expect(frameCenterX * view.scale + view.x).toBeCloseTo(
            size.width / 2,
            6,
        );
    });
});

describe('fitting and scattering across screen shapes', () => {
    const shapes = [
        ...deviceProfiles,
        parseCustomDevice('custom-1000x1000')!,
        parseCustomDevice('custom-400x1200')!,
        parseCustomDevice('custom-2048x4096')!,
    ];
    const viewports = [
        { width: 1440, height: 840 },
        { width: 1024, height: 700 },
        { width: 390, height: 694 },
        { width: 360, height: 640 },
    ];

    it.each(viewports)(
        'shows the whole device centered in a $width × $height workspace',
        (size) => {
            for (const device of shapes) {
                const shape = getDeviceGeometry(device);
                const { frame: body } = shape;
                const view = fitWorkspace(shape, body, size);
                const left = body.x * view.scale + view.x;
                const right = (body.x + body.width) * view.scale + view.x;
                const top = body.y * view.scale + view.y;
                const bottom = (body.y + body.height) * view.scale + view.y;
                expect(left, device.id).toBeGreaterThanOrEqual(0);
                expect(right, device.id).toBeLessThanOrEqual(size.width);
                expect(top, device.id).toBeGreaterThanOrEqual(0);
                expect(bottom, device.id).toBeLessThanOrEqual(size.height);
                expect((left + right) / 2).toBeCloseTo(size.width / 2, 6);
            }
        },
    );

    it.each(viewports)(
        'scatters new photos beside the device, off the screen ($width × $height)',
        (size) => {
            for (const device of shapes) {
                const shape = getDeviceGeometry(device);
                const area = scatterArea(shape, size);
                expect(area, device.id).toBeDefined();
                let n = 0;
                let seed = 1;
                const placements = scatterAroundFrame(
                    [
                        { assetId: 'wide', aspectRatio: 1.5 },
                        { assetId: 'tall', aspectRatio: 0.66 },
                        { assetId: 'square', aspectRatio: 1 },
                        { assetId: 'pano', aspectRatio: 3 },
                    ],
                    {
                        frame: shape.frame,
                        area,
                        startIndex: 0,
                        random: () => {
                            seed = (seed * 16807) % 2147483647;
                            return (seed - 1) / 2147483646;
                        },
                        createId: () => `p${n++}`,
                    },
                );
                expect(placements).toHaveLength(4);
                for (const placement of placements) {
                    const aspect = {
                        wide: 1.5,
                        tall: 0.66,
                        square: 1,
                        pano: 3,
                    }[placement.assetId as 'wide'];
                    const bounds = placementBounds(placement, aspect);
                    const overlapsScreen =
                        bounds.x < 1 &&
                        bounds.x + bounds.width > 0 &&
                        bounds.y < shape.screen.height &&
                        bounds.y + bounds.height > 0;
                    expect(overlapsScreen, device.id).toBe(false);
                }
            }
        },
    );
});
