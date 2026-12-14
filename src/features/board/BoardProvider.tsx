import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { createId } from '../../core/ids/createId';
import {
    boardReducer,
    initialBoardState,
} from '../../core/placements/boardReducer';
import type { Rect } from '../../core/coordinates/types';
import {
    aspectRatioOf,
    placementAspectRatio,
    placementBounds,
} from '../../core/placements/geometry';
import { scatterAroundFrame } from '../../core/placements/scatter';
import type { Placement } from '../../core/placements/types';
import { BoardContext, type BoardContextValue } from './boardContext';

interface BoardProviderProps {
    readonly children: ReactNode;
}

/**
 * Holds the wallpaper layout (placements) above the routes, so it survives
 * navigating to the welcome page and back. Asset data stays in
 * PhotoProvider; placements reference assets by id only.
 */
export default function BoardProvider(props: BoardProviderProps) {
    const [state, dispatch] = useReducer(boardReducer, initialBoardState);

    const syncAssets = useCallback<BoardContextValue['syncAssets']>(
        (assets, geometry, scatterArea) => {
            const current = state;
            const presentAssetIds = new Set(assets.map((asset) => asset.id));
            const newAssets = assets.filter(
                (asset) => !current.seenAssetIds.has(asset.id),
            );
            const hasOrphans = current.placements.some(
                (placement) => !presentAssetIds.has(placement.assetId),
            );
            if (newAssets.length === 0 && !hasOrphans) {
                return;
            }

            const autoPlacements = scatterAroundFrame(
                newAssets.map((asset) => ({
                    assetId: asset.id,
                    aspectRatio: aspectRatioOf(asset),
                })),
                {
                    frame: geometry.frame,
                    area: scatterArea,
                    startIndex: current.seenAssetIds.size,
                    random: Math.random,
                    createId: () => createId(),
                    occupied: occupiedBounds(current.placements, assets),
                },
            );
            dispatch({
                type: 'assets-synced',
                presentAssetIds,
                autoPlacements,
            });
        },
        [state],
    );

    const replaceBoard = useCallback<BoardContextValue['replaceBoard']>(
        (placements, seenAssetIds, options) =>
            dispatch({
                type: 'board-replaced',
                placements,
                seenAssetIds: new Set(seenAssetIds),
                refitView: options.refitView,
            }),
        [],
    );

    const value = useMemo<BoardContextValue>(
        () => ({
            placements: state.placements,
            seenAssetIds: state.seenAssetIds,
            autoPlacementVersion: state.autoPlacementVersion,
            syncAssets,
            replaceBoard,
        }),
        [
            state.placements,
            state.seenAssetIds,
            state.autoPlacementVersion,
            syncAssets,
            replaceBoard,
        ],
    );

    return <BoardContext value={value}>{props.children}</BoardContext>;
}

/** Bounds of the placements already on the board (read only). */
function occupiedBounds(
    placements: readonly Placement[],
    assets: ReadonlyArray<{ id: string; width: number; height: number }>,
): Rect[] {
    const byId = new Map(assets.map((asset) => [asset.id, asset]));
    const bounds: Rect[] = [];
    for (const placement of placements) {
        const asset = byId.get(placement.assetId);
        if (asset !== undefined) {
            bounds.push(
                placementBounds(
                    placement,
                    placementAspectRatio(asset, placement),
                ),
            );
        }
    }
    return bounds;
}
