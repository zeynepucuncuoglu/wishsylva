/**
 * Undoable edits, as pure functions DocumentState → DocumentState.
 * Board edits reuse boardReducer so validation rules stay in one place.
 */
import { boardReducer, type BoardAction } from '../placements/boardReducer';
import type { DocumentState } from './history';

export function applyBoardAction(
    doc: DocumentState,
    action: BoardAction,
): DocumentState {
    const next = boardReducer(
        {
            placements: doc.placements,
            seenAssetIds: doc.seenAssetIds,
            autoPlacementVersion: 0,
        },
        action,
    );
    return next.placements === doc.placements &&
        next.seenAssetIds === doc.seenAssetIds
        ? doc
        : {
              ...doc,
              placements: next.placements,
              seenAssetIds: next.seenAssetIds,
          };
}

/** Removes a photo together with all of its placements. */
export function removeAsset(
    doc: DocumentState,
    assetId: string,
): DocumentState {
    if (!doc.assets.some((asset) => asset.id === assetId)) {
        return doc;
    }
    const seenAssetIds = new Set(doc.seenAssetIds);
    seenAssetIds.delete(assetId);
    return {
        assets: doc.assets.filter((asset) => asset.id !== assetId),
        placements: doc.placements.filter((p) => p.assetId !== assetId),
        seenAssetIds,
    };
}
