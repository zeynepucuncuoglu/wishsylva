/**
 * Turns the board (device space) into an ordered list of draw operations in
 * EXPORT SPACE (physical pixels of the wallpaper). Pure: no canvas, no
 * images, so the geometry can be tested exactly.
 *
 * Only the screen is exported: the canvas is exactly the device resolution
 * and device-space point (0, 0) is pixel (0, 0). The device body, the
 * editor view (pan/zoom) and the viewport size play no part.
 */
import { CUSTOM_MAX_PIXELS } from '../devices/custom';
import type { Resolution } from '../devices/types';
import type { Rect } from '../coordinates/types';
import { placementAspectRatio, placementBounds } from '../placements/geometry';
import type { CropRect, Placement } from '../placements/types';

/**
 * Opaque fill behind the photos (wallpapers cannot be transparent). The
 * editor draws the empty screen in the same color, so what you see is what
 * you export; transparent areas of photos show this color or lower photos.
 */
export const WALLPAPER_BACKGROUND = '#ffffff';

/** Largest wallpaper area the app will render, in pixels. */
export const MAX_EXPORT_PIXELS = CUSTOM_MAX_PIXELS;

export interface ExportDrawOp {
    readonly placementId: string;
    readonly assetId: string;
    /** Part of the source image to draw, normalized 0..1. */
    readonly crop: CropRect;
    /** Center of the photo, export pixels. */
    readonly centerX: number;
    readonly centerY: number;
    /** Unrotated size of the photo, export pixels. */
    readonly width: number;
    readonly height: number;
    /** Clockwise, radians. */
    readonly rotation: number;
    /** No later operation uses this asset, so its image can be released. */
    readonly isLastUseOfAsset: boolean;
}

export interface ExportPlan {
    readonly width: number;
    readonly height: number;
    /** Bottom to top (the board's layer order). */
    readonly operations: readonly ExportDrawOp[];
}

export interface PlanExportInput {
    readonly resolution: Resolution;
    /** Bottom to top. */
    readonly placements: readonly Placement[];
    /** Oriented pixel size of each asset, by asset id. */
    readonly assetSizes: ReadonlyMap<
        string,
        { readonly width: number; readonly height: number }
    >;
}

export function planExport(input: PlanExportInput): ExportPlan {
    const { resolution } = input;
    if (
        !Number.isInteger(resolution.width) ||
        !Number.isInteger(resolution.height) ||
        resolution.width <= 0 ||
        resolution.height <= 0
    ) {
        throw new RangeError('Export resolution must be positive integers');
    }
    // Checked before any canvas or image buffer is allocated. Every
    // registry device is far below this; custom sizes are validated against
    // the same limit when entered and when restored.
    if (resolution.width * resolution.height > MAX_EXPORT_PIXELS) {
        throw new RangeError('Export resolution exceeds the pixel limit');
    }

    // Export pixels per device unit (one device unit = one screen width).
    const scale = resolution.width;
    const screen: Rect = {
        x: 0,
        y: 0,
        width: 1,
        height: resolution.height / resolution.width,
    };

    const visible: Omit<ExportDrawOp, 'isLastUseOfAsset'>[] = [];
    for (const placement of input.placements) {
        const size = input.assetSizes.get(placement.assetId);
        if (size === undefined) {
            continue;
        }
        const aspectRatio = placementAspectRatio(size, placement);
        // Photos entirely outside the screen are skipped, so their images
        // are never decoded.
        if (!intersects(placementBounds(placement, aspectRatio), screen)) {
            continue;
        }
        visible.push({
            placementId: placement.id,
            assetId: placement.assetId,
            crop: placement.crop,
            centerX: placement.centerX * scale,
            centerY: placement.centerY * scale,
            width: placement.width * scale,
            height: (placement.width / aspectRatio) * scale,
            rotation: (placement.rotation * Math.PI) / 180,
        });
    }

    const lastIndexByAsset = new Map<string, number>();
    visible.forEach((op, index) => lastIndexByAsset.set(op.assetId, index));

    return {
        width: resolution.width,
        height: resolution.height,
        operations: visible.map((op, index) => ({
            ...op,
            isLastUseOfAsset: lastIndexByAsset.get(op.assetId) === index,
        })),
    };
}

/** True when the rectangles overlap with a positive area. */
function intersects(a: Rect, b: Rect): boolean {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}
