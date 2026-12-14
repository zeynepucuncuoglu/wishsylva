import { createContext } from 'react';
import type { DeviceGeometry } from '../../core/coordinates/deviceSpace';
import type { Rect } from '../../core/coordinates/types';
import type { PhotoAsset } from '../../core/images/types';
import type { Placement } from '../../core/placements/types';

/**
 * The board state. User edits go through the history layer
 * (features/history), which computes the new board and applies it with
 * replaceBoard, so every edit is undoable.
 */
export interface BoardContextValue {
    /** Bottom to top. */
    readonly placements: readonly Placement[];
    /** Assets that were auto-placed once (persisted with the project). */
    readonly seenAssetIds: ReadonlySet<string>;
    /** Changes whenever the view should re-fit (auto-placement, project opened). */
    readonly autoPlacementVersion: number;
    /**
     * Reconciles the board with the current assets: removes placements of
     * deleted assets and scatters newly seen assets around the device,
     * across `scatterArea` (device units) when given. Existing placements
     * are never moved. Does nothing when already in sync. Not recorded in
     * undo history.
     */
    readonly syncAssets: (
        assets: readonly PhotoAsset[],
        geometry: DeviceGeometry,
        scatterArea?: Rect,
    ) => void;
    /** Replaces the whole board (opening a project, undo/redo). */
    readonly replaceBoard: (
        placements: readonly Placement[],
        seenAssetIds: Iterable<string>,
        options: { readonly refitView: boolean },
    ) => void;
}

export const BoardContext = createContext<BoardContextValue | null>(null);
