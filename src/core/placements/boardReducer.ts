import { croppedAspectRatio, isValidCrop } from './crop';
import { placementsOverlap } from './geometry';
import type { LayerDirection, Placement, PlacementChanges } from './types';

export interface BoardState {
    /** Bottom to top. */
    readonly placements: readonly Placement[];
    /**
     * Assets that have already been auto-placed once. Deleting all of an
     * asset's placements must not make it reappear automatically.
     */
    readonly seenAssetIds: ReadonlySet<string>;
    /** Incremented whenever automatic placements are added. */
    readonly autoPlacementVersion: number;
}

export type BoardAction =
    | {
          readonly type: 'assets-synced';
          /** Every asset that currently exists. */
          readonly presentAssetIds: ReadonlySet<string>;
          /** Placements for newly seen assets. */
          readonly autoPlacements: readonly Placement[];
      }
    | { readonly type: 'placement-added'; readonly placement: Placement }
    | {
          readonly type: 'placement-updated';
          readonly id: string;
          readonly changes: PlacementChanges;
      }
    | { readonly type: 'placement-deleted'; readonly id: string }
    | {
          readonly type: 'placement-reordered';
          readonly id: string;
          readonly direction: LayerDirection;
          /** Asset id → image aspect ratio (width/height), to find overlaps. */
          readonly assetAspectRatios: ReadonlyMap<string, number>;
      }
    | {
          /** Replaces the whole board, e.g. when a saved project is restored. */
          readonly type: 'board-replaced';
          readonly placements: readonly Placement[];
          readonly seenAssetIds: ReadonlySet<string>;
          /** True when opening a project; false for undo/redo. */
          readonly refitView: boolean;
      };

export const initialBoardState: BoardState = {
    placements: [],
    seenAssetIds: new Set(),
    autoPlacementVersion: 0,
};

export function boardReducer(
    state: BoardState,
    action: BoardAction,
): BoardState {
    switch (action.type) {
        case 'assets-synced': {
            action.autoPlacements.forEach(assertValidPlacement);
            // Idempotent: an asset is auto-placed at most once, even if the
            // same sync is dispatched twice (e.g. StrictMode effect replay).
            const autoPlacements = action.autoPlacements.filter(
                (placement) =>
                    !state.seenAssetIds.has(placement.assetId) &&
                    action.presentAssetIds.has(placement.assetId),
            );
            const kept = state.placements.filter((placement) =>
                action.presentAssetIds.has(placement.assetId),
            );
            const seen = new Set<string>();
            for (const id of [
                ...state.seenAssetIds,
                ...autoPlacements.map((p) => p.assetId),
            ]) {
                if (action.presentAssetIds.has(id)) {
                    seen.add(id);
                }
            }
            if (
                autoPlacements.length === 0 &&
                kept.length === state.placements.length &&
                seen.size === state.seenAssetIds.size
            ) {
                return state;
            }
            return {
                placements: [...kept, ...autoPlacements],
                seenAssetIds: seen,
                autoPlacementVersion:
                    autoPlacements.length > 0
                        ? state.autoPlacementVersion + 1
                        : state.autoPlacementVersion,
            };
        }
        case 'placement-added': {
            assertValidPlacement(action.placement);
            if (state.placements.some((p) => p.id === action.placement.id)) {
                throw new Error(
                    `Duplicate placement id ${action.placement.id}`,
                );
            }
            const seen = new Set(state.seenAssetIds);
            seen.add(action.placement.assetId);
            return {
                ...state,
                placements: [...state.placements, action.placement],
                seenAssetIds: seen,
            };
        }
        case 'placement-updated': {
            const index = state.placements.findIndex((p) => p.id === action.id);
            if (index === -1) {
                return state;
            }
            const updated = { ...state.placements[index], ...action.changes };
            assertValidPlacement(updated);
            const placements = [...state.placements];
            placements[index] = updated;
            return { ...state, placements };
        }
        case 'placement-deleted': {
            const placements = state.placements.filter(
                (p) => p.id !== action.id,
            );
            return placements.length === state.placements.length
                ? state
                : { ...state, placements };
        }
        case 'placement-reordered': {
            const placements = reorder(
                state.placements,
                action.id,
                action.direction,
                action.assetAspectRatios,
            );
            return placements === state.placements
                ? state
                : { ...state, placements };
        }
        case 'board-replaced': {
            action.placements.forEach(assertValidPlacement);
            const ids = new Set(action.placements.map((p) => p.id));
            if (ids.size !== action.placements.length) {
                throw new Error('Duplicate placement ids in replaced board');
            }
            const seen = new Set(action.seenAssetIds);
            for (const placement of action.placements) {
                seen.add(placement.assetId);
            }
            return {
                placements: action.placements,
                seenAssetIds: seen,
                // Bumping makes the editor re-fit the view to the content.
                autoPlacementVersion: action.refitView
                    ? state.autoPlacementVersion + 1
                    : state.autoPlacementVersion,
            };
        }
    }
}

/**
 * Moves one placement in the stacking order. Returns the same array if
 * nothing changes.
 *
 * 'front' / 'back' move to the top / bottom. 'forward' / 'backward' move one
 * VISIBLE step: just past the nearest placement above / below that overlaps
 * the moved one. Stepping past a non-overlapping placement (e.g. a photo on
 * the other side of the device) would change nothing on screen, so those are
 * skipped; with no overlapping placement in that direction nothing changes.
 * Placements whose asset ratio is unknown are not drawn and never overlap.
 */
export function reorder(
    placements: readonly Placement[],
    id: string,
    direction: LayerDirection,
    assetAspectRatios: ReadonlyMap<string, number>,
): readonly Placement[] {
    const index = placements.findIndex((p) => p.id === id);
    if (index === -1) {
        return placements;
    }
    let target = index;
    if (direction === 'front') {
        target = placements.length - 1;
    } else if (direction === 'back') {
        target = 0;
    } else {
        const moved = placements[index];
        const movedAspect = aspectOf(moved, assetAspectRatios);
        const step = direction === 'forward' ? 1 : -1;
        if (movedAspect !== null) {
            for (
                let i = index + step;
                i >= 0 && i < placements.length;
                i += step
            ) {
                const other = placements[i];
                const otherAspect = aspectOf(other, assetAspectRatios);
                if (
                    otherAspect !== null &&
                    placementsOverlap(moved, movedAspect, other, otherAspect)
                ) {
                    target = i;
                    break;
                }
            }
        }
    }
    if (target === index) {
        return placements;
    }
    const result = [...placements];
    const [moved] = result.splice(index, 1);
    result.splice(target, 0, moved);
    return result;
}

/** Whether reorder() would change anything (for enabling the controls). */
export function canReorder(
    placements: readonly Placement[],
    id: string,
    direction: LayerDirection,
    assetAspectRatios: ReadonlyMap<string, number>,
): boolean {
    return reorder(placements, id, direction, assetAspectRatios) !== placements;
}

function aspectOf(
    placement: Placement,
    assetAspectRatios: ReadonlyMap<string, number>,
): number | null {
    const imageAspect = assetAspectRatios.get(placement.assetId);
    return imageAspect === undefined
        ? null
        : croppedAspectRatio(imageAspect, placement.crop);
}

export function assertValidPlacement(placement: Placement): void {
    const values = [
        placement.centerX,
        placement.centerY,
        placement.width,
        placement.rotation,
    ];
    if (!values.every(Number.isFinite) || placement.width <= 0) {
        throw new RangeError(
            `Invalid placement geometry for ${placement.id}: positions, width and rotation must be finite and width positive`,
        );
    }
    if (!isValidCrop(placement.crop)) {
        throw new RangeError(
            `Invalid crop for ${placement.id}: must be a non-empty rectangle inside 0..1`,
        );
    }
}
