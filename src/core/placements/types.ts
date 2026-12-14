/**
 * One appearance of a photo on the board. Several placements may share an
 * asset; each has its own identity and transform.
 *
 * All geometry is in DEVICE SPACE (see core/coordinates/deviceSpace.ts):
 * stable across viewport sizes, zoom levels and export resolution.
 * Height is not stored: it is always width / displayed aspect ratio (the
 * asset's aspect ratio adjusted by the crop), so the photo can never be
 * stretched.
 *
 * Layer order is the order of placements in the board (last = top).
 */
export interface Placement {
    readonly id: string;
    readonly assetId: string;
    /** Center of the photo, device units. */
    readonly centerX: number;
    readonly centerY: number;
    /** Unrotated width, device units (> 0). */
    readonly width: number;
    /** Clockwise rotation around the center, degrees. */
    readonly rotation: number;
    /** Visible part of the photo (see CropRect). */
    readonly crop: CropRect;
}

/**
 * Part of the photo that is shown, normalized to the oriented image
 * (0..1 on both axes, independent of pixel size). Because it is normalized,
 * the same crop applies to the working copy (editor) and to the
 * full-resolution render source (export).
 */
export interface CropRect {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

export type PlacementChanges = Partial<
    Pick<Placement, 'centerX' | 'centerY' | 'width' | 'rotation' | 'crop'>
>;

export type LayerDirection = 'front' | 'forward' | 'backward' | 'back';
