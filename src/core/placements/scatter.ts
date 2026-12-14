import type { Rect } from '../coordinates/types';
import { FULL_CROP } from './crop';
import {
    INITIAL_LONG_EDGE,
    initialPlacementWidth,
    placementHeight,
} from './geometry';
import type { Placement } from './types';

export interface ScatterItem {
    readonly assetId: string;
    readonly aspectRatio: number;
}

export interface ScatterOptions {
    /** Device body, device units. Photos are scattered beside it. */
    readonly frame: Rect;
    /**
     * Workspace visible around the device when the device alone is fitted
     * to the view, device units. Photos spread across it on both sides.
     * Where it leaves less than a minimum band beside the device (narrow
     * screens), the bands extend past it and photos peek in from the
     * edges. Omit it for the minimum bands.
     */
    readonly area?: Rect;
    /** Index of the first item, so successive batches alternate sides. */
    readonly startIndex: number;
    /** Returns a number in [0, 1). Injected for deterministic tests. */
    readonly random: () => number;
    readonly createId: () => string;
    /**
     * Bounds of photos already on the board. New photos avoid them where
     * there is room; existing placements are never moved.
     */
    readonly occupied?: readonly Rect[];
}

/** Narrowest and widest band beside the device, in screen widths. */
const MIN_BAND_WIDTH = 0.75;
const MAX_BAND_WIDTH = 2.4;
/** Gap between the device body and a band, in screen widths. */
const BAND_GAP = 0.06;
/** Maximum absolute random tilt, degrees. */
const MAX_TILT = 10;
/** Random spots tried per photo; the best one is kept. */
const CANDIDATES = 40;
/** Breathing room counted as overlap, in screen widths. */
const SPACING = 0.03;
/** Clearance from the nearest photo that counts as comfortable. */
const COMFORTABLE_GAP = 0.12;
/**
 * Share of the free band area that new photos (as squares of their long
 * edge) may cover before they start smaller; random arrangements without
 * overlap get hard to find well before the bands are full.
 */
const FILL = 0.36;
/** Smallest long edge for a crowded batch, in screen widths. */
const MIN_LONG_EDGE = 0.26;

/**
 * Initial "photos on a desk" arrangement: alternates left and right of the
 * device body, at random spots in a band on each side, with a slight
 * random tilt. Each photo takes the best of several random spots: the
 * least overlap first, then comfortable clearance from its neighbours, so
 * the layout stays irregular but evenly spread. Large batches start
 * smaller (down to a minimum) so they fit the bands with little overlap.
 * Photos start outside the screen; the user drags them onto it.
 */
export function scatterAroundFrame(
    items: readonly ScatterItem[],
    options: ScatterOptions,
): Placement[] {
    const { frame, random } = options;
    const taken: Rect[] = [...(options.occupied ?? [])];
    const bands = sideBands(frame, options.area);
    const longEdge = batchLongEdge(items.length, bands, taken);

    return items.map((item, offset) => {
        const index = options.startIndex + offset;
        const band = bands[index % 2];
        const width = initialPlacementWidth(item.aspectRatio, longEdge);
        const height = placementHeight(width, item.aspectRatio);
        const rotation = (random() * 2 - 1) * MAX_TILT;
        // Half extents of the tilted photo's bounding box.
        const radians = (Math.abs(rotation) * Math.PI) / 180;
        const halfWidth =
            (width * Math.cos(radians) + height * Math.sin(radians)) / 2;
        const halfHeight =
            (width * Math.sin(radians) + height * Math.cos(radians)) / 2;
        const xRoom = Math.max(0, band.width - 2 * halfWidth);
        const yRoom = Math.max(0, band.height - 2 * halfHeight);
        // Without room, the photo hugs the device's side of the band.
        const xStart =
            index % 2 === 0
                ? band.x + band.width - halfWidth - xRoom
                : band.x + halfWidth;

        let best: { x: number; y: number; score: Score } | null = null;
        for (let i = 0; i < CANDIDATES; i++) {
            const x = xStart + random() * xRoom;
            const y = band.y + halfHeight + random() * yRoom;
            const footprint = box(x, y, halfWidth, halfHeight);
            const score: Score = {
                overlap: overlapArea(grow(footprint, SPACING), taken),
                clearance: Math.min(
                    COMFORTABLE_GAP,
                    nearestGap(footprint, taken),
                ),
            };
            if (best === null || isBetter(score, best.score)) {
                best = { x, y, score };
            }
            if (score.overlap === 0 && score.clearance >= COMFORTABLE_GAP) {
                break;
            }
        }
        // CANDIDATES ≥ 1, so a spot was always chosen.
        const { x: centerX, y: centerY } = best!;
        taken.push(box(centerX, centerY, halfWidth, halfHeight));

        return {
            id: options.createId(),
            assetId: item.assetId,
            centerX,
            centerY,
            width,
            rotation,
            crop: FULL_CROP,
        };
    });
}

/**
 * The device with the narrowest bands beside it: the least space new
 * photos take, for estimating the view they will be seen in.
 */
export function minimumScatterBounds(frame: Rect): Rect {
    const margin = BAND_GAP + MIN_BAND_WIDTH;
    return { ...frame, x: frame.x - margin, width: frame.width + 2 * margin };
}

interface Score {
    readonly overlap: number;
    readonly clearance: number;
}

function isBetter(a: Score, b: Score): boolean {
    return a.overlap !== b.overlap
        ? a.overlap < b.overlap
        : a.clearance > b.clearance;
}

/**
 * Left and right bands, equally wide so the device stays centered, as
 * wide as the area allows (within limits) and at least as tall as the
 * device.
 */
function sideBands(frame: Rect, area: Rect | undefined): readonly [Rect, Rect] {
    const frameRight = frame.x + frame.width;
    const frameBottom = frame.y + frame.height;
    const room =
        area === undefined
            ? 0
            : Math.min(
                  frame.x - BAND_GAP - area.x,
                  area.x + area.width - frameRight - BAND_GAP,
              );
    const width = Math.min(MAX_BAND_WIDTH, Math.max(MIN_BAND_WIDTH, room));
    const top = Math.min(frame.y, area?.y ?? frame.y);
    const bottom = Math.max(
        frameBottom,
        area === undefined ? frameBottom : area.y + area.height,
    );
    const height = bottom - top;
    return [
        { x: frame.x - BAND_GAP - width, y: top, width, height },
        { x: frameRight + BAND_GAP, y: top, width, height },
    ];
}

/** Long edge for every photo of a batch: smaller when the bands are crowded. */
function batchLongEdge(
    count: number,
    bands: readonly Rect[],
    occupied: readonly Rect[],
): number {
    if (count === 0) {
        return INITIAL_LONG_EDGE;
    }
    let free = 0;
    for (const band of bands) {
        free += band.width * band.height - overlapArea(band, occupied);
    }
    const edge = Math.sqrt((FILL * Math.max(0, free)) / count);
    return Math.min(INITIAL_LONG_EDGE, Math.max(MIN_LONG_EDGE, edge));
}

function box(
    centerX: number,
    centerY: number,
    halfWidth: number,
    halfHeight: number,
): Rect {
    return {
        x: centerX - halfWidth,
        y: centerY - halfHeight,
        width: 2 * halfWidth,
        height: 2 * halfHeight,
    };
}

function grow(rect: Rect, by: number): Rect {
    return {
        x: rect.x - by,
        y: rect.y - by,
        width: rect.width + 2 * by,
        height: rect.height + 2 * by,
    };
}

/** Total area shared between `rect` and each of `others`. */
function overlapArea(rect: Rect, others: readonly Rect[]): number {
    let total = 0;
    for (const other of others) {
        const w =
            Math.min(rect.x + rect.width, other.x + other.width) -
            Math.max(rect.x, other.x);
        const h =
            Math.min(rect.y + rect.height, other.y + other.height) -
            Math.max(rect.y, other.y);
        if (w > 0 && h > 0) {
            total += w * h;
        }
    }
    return total;
}

/** Distance from `rect` to the nearest of `others` (0 when touching). */
function nearestGap(rect: Rect, others: readonly Rect[]): number {
    let nearest = Infinity;
    for (const other of others) {
        const dx = Math.max(
            0,
            other.x - (rect.x + rect.width),
            rect.x - (other.x + other.width),
        );
        const dy = Math.max(
            0,
            other.y - (rect.y + rect.height),
            rect.y - (other.y + other.height),
        );
        nearest = Math.min(nearest, Math.hypot(dx, dy));
    }
    return nearest;
}
