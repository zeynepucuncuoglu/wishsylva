import { describe, expect, it } from 'vitest';
import { iphone12 } from '../devices/profiles/iphone12';
import { getFrameAspectRatio } from '../devices/geometry';
import { getDeviceGeometry, getScreenHeight } from './deviceSpace';
import { deviceToExport, exportToDevice, getExportScale } from './export';
import {
    deviceToWorkspace,
    fitView,
    panBy,
    workspaceToDevice,
    zoomAt,
} from './view';

describe('device space', () => {
    const geometry = getDeviceGeometry(iphone12);

    it('uses one screen width as the unit', () => {
        expect(geometry.screen).toEqual({
            x: 0,
            y: 0,
            width: 1,
            height: 2532 / 1170,
        });
        expect(getScreenHeight(iphone12)).toBeCloseTo(2532 / 1170, 12);
    });

    it('places the frame around the screen with the derived aspect ratio', () => {
        const { frame, screen } = geometry;
        expect(frame.x).toBeLessThan(0);
        expect(frame.y).toBeLessThan(0);
        expect(frame.x + frame.width).toBeGreaterThan(screen.width);
        expect(frame.y + frame.height).toBeGreaterThan(screen.height);
        expect(frame.width / frame.height).toBeCloseTo(
            getFrameAspectRatio(iphone12),
            12,
        );
        // Screen is horizontally centered in the frame.
        expect(frame.x + frame.width / 2).toBeCloseTo(0.5, 2);
    });

    it('uses the profile corner radius in screen widths', () => {
        expect(geometry.screenCornerRadius).toBe(0.121);
        expect(geometry.frameCornerRadius).toBeGreaterThan(0.121);
    });
});

describe('export space', () => {
    it('maps the screen corners to the export resolution', () => {
        expect(getExportScale(iphone12)).toBe(1170);
        const bottomRight = deviceToExport(
            { x: 1, y: getScreenHeight(iphone12) },
            iphone12,
        );
        expect(bottomRight.x).toBeCloseTo(1170, 9);
        expect(bottomRight.y).toBeCloseTo(2532, 9);
    });

    it('round-trips device ↔ export points', () => {
        const point = { x: -0.3, y: 1.7 };
        const back = exportToDevice(deviceToExport(point, iphone12), iphone12);
        expect(back.x).toBeCloseTo(point.x, 12);
        expect(back.y).toBeCloseTo(point.y, 12);
    });
});

describe('view transform', () => {
    const view = { scale: 300, x: 120, y: 40 };

    it('maps device points to workspace pixels', () => {
        expect(deviceToWorkspace({ x: 1, y: 2 }, view)).toEqual({
            x: 420,
            y: 640,
        });
    });

    it('round-trips workspace ↔ device points', () => {
        const point = { x: 37.5, y: -12 };
        const back = deviceToWorkspace(workspaceToDevice(point, view), view);
        expect(back.x).toBeCloseTo(point.x, 9);
        expect(back.y).toBeCloseTo(point.y, 9);
    });

    it('fits and centers bounds inside the viewport with padding', () => {
        const bounds = { x: -1, y: 0, width: 3, height: 2 };
        const fitted = fitView(bounds, { width: 800, height: 600 }, 20);

        const topLeft = deviceToWorkspace({ x: -1, y: 0 }, fitted);
        const bottomRight = deviceToWorkspace({ x: 2, y: 2 }, fitted);
        expect(topLeft.x).toBeGreaterThanOrEqual(20 - 1e-9);
        expect(topLeft.y).toBeGreaterThanOrEqual(20 - 1e-9);
        expect(bottomRight.x).toBeLessThanOrEqual(780 + 1e-9);
        expect(bottomRight.y).toBeLessThanOrEqual(580 + 1e-9);
        expect((topLeft.x + bottomRight.x) / 2).toBeCloseTo(400, 9);
        expect((topLeft.y + bottomRight.y) / 2).toBeCloseTo(300, 9);
    });

    it('keeps the device layout stable when the viewport is resized', () => {
        // Same device-space bounds, two viewports: relative positions match.
        const bounds = { x: 0, y: 0, width: 1, height: 2 };
        const small = fitView(bounds, { width: 400, height: 300 }, 10);
        const large = fitView(bounds, { width: 1600, height: 1200 }, 10);
        const point = { x: 0.25, y: 1.5 };
        const inSmall = deviceToWorkspace(point, small);
        const inLarge = deviceToWorkspace(point, large);
        expect(workspaceToDevice(inSmall, small)).toEqual(point);
        expect(workspaceToDevice(inLarge, large).x).toBeCloseTo(0.25, 12);
    });

    it('zooms around an anchor point that stays fixed', () => {
        const anchor = { x: 250, y: 300 };
        const before = workspaceToDevice(anchor, view);
        const zoomed = zoomAt(view, 2, anchor, {
            minScale: 1,
            maxScale: 10_000,
        });
        expect(zoomed.scale).toBe(600);
        const after = workspaceToDevice(anchor, zoomed);
        expect(after.x).toBeCloseTo(before.x, 9);
        expect(after.y).toBeCloseTo(before.y, 9);
    });

    it('clamps zoom to the limits', () => {
        const limits = { minScale: 200, maxScale: 400 };
        expect(zoomAt(view, 10, { x: 0, y: 0 }, limits).scale).toBe(400);
        expect(zoomAt(view, 0.1, { x: 0, y: 0 }, limits).scale).toBe(200);
    });

    it('pans by a workspace delta', () => {
        expect(panBy(view, { x: 5, y: -5 })).toEqual({
            scale: 300,
            x: 125,
            y: 35,
        });
    });

    it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
        'rejects an invalid zoom factor %s',
        (factor) => {
            expect(() =>
                zoomAt(
                    view,
                    factor,
                    { x: 0, y: 0 },
                    {
                        minScale: 1,
                        maxScale: 2,
                    },
                ),
            ).toThrow(RangeError);
        },
    );

    it('rejects empty bounds or viewport', () => {
        expect(() =>
            fitView(
                { x: 0, y: 0, width: 0, height: 1 },
                { width: 1, height: 1 },
                0,
            ),
        ).toThrow(RangeError);
        expect(() =>
            fitView(
                { x: 0, y: 0, width: 1, height: 1 },
                { width: 0, height: 1 },
                0,
            ),
        ).toThrow(RangeError);
    });
});
