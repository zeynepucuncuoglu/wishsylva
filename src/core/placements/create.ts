import type { DeviceGeometry } from '../coordinates/deviceSpace';
import { FULL_CROP } from './crop';
import { aspectRatioOf, initialPlacementWidth } from './geometry';
import type { Placement } from './types';

/** Random offset of photos added onto the screen, in screen widths. */
const ADD_JITTER = 0.08;
/** Offset of a duplicated placement, in screen widths. */
const DUPLICATE_OFFSET = 0.06;

/** A new, uncropped placement near the center of the screen. */
export function createPlacementOnScreen(
    asset: { id: string; width: number; height: number },
    geometry: DeviceGeometry,
    random: () => number,
    createId: () => string,
): Placement {
    const jitter = () => (random() * 2 - 1) * ADD_JITTER;
    return {
        id: createId(),
        assetId: asset.id,
        centerX: geometry.screen.width / 2 + jitter(),
        centerY: geometry.screen.height / 2 + jitter(),
        width: initialPlacementWidth(aspectRatioOf(asset)),
        rotation: 0,
        crop: FULL_CROP,
    };
}

/** A copy of a placement, slightly offset so both are visible. */
export function duplicatePlacement(
    source: Placement,
    createId: () => string,
): Placement {
    return {
        ...source,
        id: createId(),
        centerX: source.centerX + DUPLICATE_OFFSET,
        centerY: source.centerY + DUPLICATE_OFFSET,
    };
}
