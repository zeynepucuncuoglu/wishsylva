import { createContext } from 'react';
import type { DeviceGeometry } from '../../core/coordinates/deviceSpace';
import type { PhotoAsset } from '../../core/images/types';
import type {
    LayerDirection,
    PlacementChanges,
} from '../../core/placements/types';

/**
 * Undoable edits of the open project, plus undo/redo. Every user edit of
 * photos or placements goes through here; each call is one history step
 * (gestures call it once, when they end).
 */
export interface HistoryContextValue {
    readonly canUndo: boolean;
    readonly canRedo: boolean;
    /** Label of the step undo would revert, e.g. "Move photo". */
    readonly undoLabel: string | null;
    readonly redoLabel: string | null;
    readonly undo: () => void;
    readonly redo: () => void;

    /** Returns the new placement id. */
    readonly addPlacement: (
        asset: PhotoAsset,
        geometry: DeviceGeometry,
    ) => string;
    /** Returns the new placement id, or null if the source is gone. */
    readonly duplicatePlacement: (id: string) => string | null;
    readonly updatePlacement: (id: string, changes: PlacementChanges) => void;
    readonly deletePlacement: (id: string) => void;
    readonly reorderPlacement: (id: string, direction: LayerDirection) => void;
    /** Removes a photo and its placements (undoable). */
    readonly removePhoto: (assetId: string) => void;
    /** False while uploads are processing (the photo list is changing). */
    readonly canRemovePhotos: boolean;

    /** Clears the history (another project was opened). */
    readonly reset: () => void;
    /**
     * Photos no longer in the project that undo/redo can bring back. They
     * stay stored until they leave the history.
     */
    readonly retainedAssets: readonly PhotoAsset[];
}

export const HistoryContext = createContext<HistoryContextValue | null>(null);
