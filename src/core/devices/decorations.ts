import type { DeviceGeometry } from '../coordinates/deviceSpace';
import type { DeviceCutout } from './types';

/**
 * Editor-only decorations in device units (one unit = screen width).
 * Approximate shapes: they show roughly what the phone covers, and are
 * never part of the board data or the exported wallpaper.
 */
export type Decoration =
    | {
          readonly kind: 'rect';
          readonly x: number;
          readonly y: number;
          readonly width: number;
          readonly height: number;
          /** [top-left, top-right, bottom-right, bottom-left]. */
          readonly cornerRadius: readonly [number, number, number, number];
      }
    | {
          readonly kind: 'circle';
          readonly x: number;
          readonly y: number;
          readonly radius: number;
          /** Drawn as an outline on the body instead of filled. */
          readonly outline: boolean;
      };

const NOTCH_WIDTH = 0.48;
const NOTCH_HEIGHT = 0.078;
const NOTCH_RADIUS = 0.035;
const ISLAND_WIDTH = 0.32;
const ISLAND_HEIGHT = 0.094;
const ISLAND_TOP = 0.028;
const HOLE_RADIUS = 0.018;
const HOLE_CENTER_Y = 0.04;
/** Home button radius relative to the bezel below the screen. */
const HOME_BUTTON_RATIO = 0.33;

/** Shapes drawn over the top of the screen (above the photos). */
export function screenDecorations(
    cutout: DeviceCutout | undefined,
    geometry: DeviceGeometry,
): Decoration[] {
    const centerX = geometry.screen.x + geometry.screen.width / 2;
    switch (cutout) {
        case 'notch':
            return [
                {
                    kind: 'rect',
                    x: centerX - NOTCH_WIDTH / 2,
                    y: geometry.screen.y,
                    width: NOTCH_WIDTH,
                    height: NOTCH_HEIGHT,
                    cornerRadius: [0, 0, NOTCH_RADIUS, NOTCH_RADIUS],
                },
            ];
        case 'dynamic-island': {
            const r = ISLAND_HEIGHT / 2;
            return [
                {
                    kind: 'rect',
                    x: centerX - ISLAND_WIDTH / 2,
                    y: geometry.screen.y + ISLAND_TOP,
                    width: ISLAND_WIDTH,
                    height: ISLAND_HEIGHT,
                    cornerRadius: [r, r, r, r],
                },
            ];
        }
        case 'punch-hole':
            return [
                {
                    kind: 'circle',
                    x: centerX,
                    y: geometry.screen.y + HOLE_CENTER_Y,
                    radius: HOLE_RADIUS,
                    outline: false,
                },
            ];
        default:
            return [];
    }
}

/** Shapes drawn on the device body, outside the screen (below the photos). */
export function bodyDecorations(
    cutout: DeviceCutout | undefined,
    geometry: DeviceGeometry,
): Decoration[] {
    if (cutout !== 'home-button') {
        return [];
    }
    const { frame, screen } = geometry;
    const screenBottom = screen.y + screen.height;
    const bezel = frame.y + frame.height - screenBottom;
    return [
        {
            kind: 'circle',
            x: screen.x + screen.width / 2,
            y: screenBottom + bezel / 2,
            radius: bezel * HOME_BUTTON_RATIO,
            outline: true,
        },
    ];
}
