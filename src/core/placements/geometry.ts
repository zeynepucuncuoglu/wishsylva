import type { Rect } from '../coordinates/types';
import { croppedAspectRatio } from './crop';
import type { Placement } from './types';

/** Longest edge of a newly placed photo, in screen widths. */
export const INITIAL_LONG_EDGE = 0.42;

/** Width/height of an asset; throws for impossible dimensions. */
export function aspectRatioOf(size: { width: number; height: number }): number {
    if (!(size.width > 0 && size.height > 0)) {
        throw new RangeError('Asset dimensions must be positive');
    }
    return size.width / size.height;
}

/** Asset id → image aspect ratio, as needed by layer-order operations. */
export function aspectRatiosById(
    assets: ReadonlyArray<{ id: string; width: number; height: number }>,
): Map<string, number> {
    return new Map(assets.map((asset) => [asset.id, aspectRatioOf(asset)]));
}

/**
 * Displayed width/height of a placement: the asset's aspect ratio adjusted
 * by the placement's crop. Placement height = width / this.
 */
export function placementAspectRatio(
    asset: { width: number; height: number },
    placement: Pick<Placement, 'crop'>,
): number {
    return croppedAspectRatio(aspectRatioOf(asset), placement.crop);
}

/** Placement width giving the photo a longest edge of `longEdge`. */
export function initialPlacementWidth(
    aspectRatio: number,
    longEdge = INITIAL_LONG_EDGE,
): number {
    return aspectRatio >= 1 ? longEdge : longEdge * aspectRatio;
}

export function placementHeight(width: number, aspectRatio: number): number {
    return width / aspectRatio;
}

/** Axis-aligned bounding box of a (possibly rotated) placement. */
export function placementBounds(
    placement: Placement,
    aspectRatio: number,
): Rect {
    const halfWidth = placement.width / 2;
    const halfHeight = placementHeight(placement.width, aspectRatio) / 2;
    const radians = (placement.rotation * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));
    const extentX = halfWidth * cos + halfHeight * sin;
    const extentY = halfWidth * sin + halfHeight * cos;
    return {
        x: placement.centerX - extentX,
        y: placement.centerY - extentY,
        width: 2 * extentX,
        height: 2 * extentY,
    };
}

/** Corners of a (possibly rotated) placement, device units. */
function placementCorners(
    placement: Placement,
    aspectRatio: number,
): ReadonlyArray<{ x: number; y: number }> {
    const halfWidth = placement.width / 2;
    const halfHeight = placementHeight(placement.width, aspectRatio) / 2;
    const radians = (placement.rotation * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return [
        [-halfWidth, -halfHeight],
        [halfWidth, -halfHeight],
        [halfWidth, halfHeight],
        [-halfWidth, halfHeight],
    ].map(([dx, dy]) => ({
        x: placement.centerX + dx * cos - dy * sin,
        y: placement.centerY + dx * sin + dy * cos,
    }));
}

/**
 * Whether two placements visibly overlap: their rotated rectangles share
 * some area (separating axis test). Touching edges do not count.
 */
export function placementsOverlap(
    a: Placement,
    aspectRatioA: number,
    b: Placement,
    aspectRatioB: number,
): boolean {
    const cornersA = placementCorners(a, aspectRatioA);
    const cornersB = placementCorners(b, aspectRatioB);
    // A gap along any edge normal of either rectangle separates them.
    for (const corners of [cornersA, cornersB]) {
        for (let i = 0; i < 2; i++) {
            const axis = {
                x: -(corners[i + 1].y - corners[i].y),
                y: corners[i + 1].x - corners[i].x,
            };
            const project = (point: { x: number; y: number }) =>
                point.x * axis.x + point.y * axis.y;
            const projA = cornersA.map(project);
            const projB = cornersB.map(project);
            const gap = Math.max(
                Math.min(...projB) - Math.max(...projA),
                Math.min(...projA) - Math.max(...projB),
            );
            // Relative tolerance: touching edges are not an overlap.
            const scale = Math.hypot(axis.x, axis.y) * (a.width + b.width);
            if (gap >= -1e-9 * scale) {
                return false;
            }
        }
    }
    return true;
}

export function unionRects(rects: readonly Rect[]): Rect | null {
    if (rects.length === 0) {
        return null;
    }
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const rect of rects) {
        left = Math.min(left, rect.x);
        top = Math.min(top, rect.y);
        right = Math.max(right, rect.x + rect.width);
        bottom = Math.max(bottom, rect.y + rect.height);
    }
    return { x: left, y: top, width: right - left, height: bottom - top };
}
