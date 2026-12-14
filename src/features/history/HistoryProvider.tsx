import {
    useCallback,
    useLayoutEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import {
    EMPTY_HISTORY,
    applyTransition,
    changesAssets,
    recordEntry,
    retainedAssets,
    sameAssets,
    type DocumentState,
    type HistoryState,
} from '../../core/history/history';
import { applyBoardAction, removeAsset } from '../../core/history/operations';
import { createStepTracker } from '../../core/history/stepTracker';
import { createId } from '../../core/ids/createId';
import {
    createPlacementOnScreen,
    duplicatePlacement as duplicateOf,
} from '../../core/placements/create';
import { aspectRatiosById } from '../../core/placements/geometry';
import type { PlacementChanges } from '../../core/placements/types';
import { useBoard } from '../board/useBoard';
import { usePhotos } from '../photos/usePhotos';
import { HistoryContext, type HistoryContextValue } from './historyContext';

interface HistoryProviderProps {
    readonly children: ReactNode;
}

/**
 * Session-only undo/redo for the open project. Must be inside
 * PhotoProvider and BoardProvider; ProjectProvider (inside this) resets it
 * when another project is opened, so histories never mix.
 *
 * While uploads are processing, steps that add or remove photos are
 * blocked: the photo list is being appended to at that moment.
 */
export default function HistoryProvider(props: HistoryProviderProps) {
    const { photos, progress, replacePhotos } = usePhotos();
    const { placements, seenAssetIds, replaceBoard } = useBoard();
    const [history, setHistory] = useState<HistoryState>(EMPTY_HISTORY);
    const isProcessing = progress !== null;

    const current = useMemo<DocumentState>(
        () => ({
            assets: photos.map((photo) => photo.asset),
            placements,
            seenAssetIds,
        }),
        [photos, placements, seenAssetIds],
    );

    // Steps start from the latest document, not the last rendered one, so
    // several edits before a re-render all build on each other.
    const [tracker] = useState(() => createStepTracker(current));
    useLayoutEffect(() => {
        tracker.sync(current);
    }, [tracker, current]);

    /** Writes `next` (derived from `base`) to the providers; autosave follows. */
    const apply = useCallback(
        (next: DocumentState, base: DocumentState) => {
            if (!sameAssets(next.assets, base.assets)) {
                replacePhotos(next.assets);
            }
            if (
                next.placements !== base.placements ||
                next.seenAssetIds !== base.seenAssetIds
            ) {
                replaceBoard(next.placements, next.seenAssetIds, {
                    refitView: false,
                });
            }
        },
        [replacePhotos, replaceBoard],
    );

    /** Performs one undoable step. Returns false when nothing changed. */
    const commit = useCallback(
        (label: string, transform: (doc: DocumentState) => DocumentState) => {
            const entry = tracker.step(label, transform);
            if (entry === null) {
                return false;
            }
            apply(entry.after, entry.before);
            setHistory((h) => recordEntry(h, entry));
            return true;
        },
        [tracker, apply],
    );

    const nextUndo = history.past.at(-1);
    const nextRedo = history.future[0];
    const canUndo =
        nextUndo !== undefined && !(isProcessing && changesAssets(nextUndo));
    const canRedo =
        nextRedo !== undefined && !(isProcessing && changesAssets(nextRedo));

    const undo = useCallback(() => {
        if (!canUndo || nextUndo === undefined) {
            return;
        }
        const base = tracker.latest();
        const next = applyTransition(base, nextUndo.after, nextUndo.before);
        tracker.moveTo(next);
        apply(next, base);
        setHistory({
            past: history.past.slice(0, -1),
            future: [nextUndo, ...history.future],
        });
    }, [canUndo, nextUndo, tracker, apply, history]);

    const redo = useCallback(() => {
        if (!canRedo || nextRedo === undefined) {
            return;
        }
        const base = tracker.latest();
        const next = applyTransition(base, nextRedo.before, nextRedo.after);
        tracker.moveTo(next);
        apply(next, base);
        setHistory({
            past: [...history.past, nextRedo],
            future: history.future.slice(1),
        });
    }, [canRedo, nextRedo, tracker, apply, history]);

    const addPlacement = useCallback<HistoryContextValue['addPlacement']>(
        (asset, geometry) => {
            const placement = createPlacementOnScreen(
                asset,
                geometry,
                Math.random,
                () => createId(),
            );
            commit('Add photo to board', (doc) =>
                applyBoardAction(doc, { type: 'placement-added', placement }),
            );
            return placement.id;
        },
        [commit],
    );

    const duplicatePlacement = useCallback<
        HistoryContextValue['duplicatePlacement']
    >(
        (id) => {
            const source = tracker.latest().placements.find((p) => p.id === id);
            if (source === undefined) {
                return null;
            }
            const copy = duplicateOf(source, () => createId());
            commit('Duplicate photo', (doc) =>
                applyBoardAction(doc, {
                    type: 'placement-added',
                    placement: copy,
                }),
            );
            return copy.id;
        },
        [tracker, commit],
    );

    const updatePlacement = useCallback<HistoryContextValue['updatePlacement']>(
        (id, changes) => {
            commit(labelForChanges(changes), (doc) =>
                applyBoardAction(doc, {
                    type: 'placement-updated',
                    id,
                    changes,
                }),
            );
        },
        [commit],
    );

    const deletePlacement = useCallback<HistoryContextValue['deletePlacement']>(
        (id) => {
            commit('Delete photo from board', (doc) =>
                applyBoardAction(doc, { type: 'placement-deleted', id }),
            );
        },
        [commit],
    );

    const reorderPlacement = useCallback<
        HistoryContextValue['reorderPlacement']
    >(
        (id, direction) => {
            commit('Change layer order', (doc) =>
                applyBoardAction(doc, {
                    type: 'placement-reordered',
                    id,
                    direction,
                    assetAspectRatios: aspectRatiosById(doc.assets),
                }),
            );
        },
        [commit],
    );

    const removePhoto = useCallback<HistoryContextValue['removePhoto']>(
        (assetId) => {
            if (isProcessing) {
                return;
            }
            commit('Remove photo', (doc) => removeAsset(doc, assetId));
        },
        [isProcessing, commit],
    );

    const reset = useCallback(() => setHistory(EMPTY_HISTORY), []);

    const retained = useMemo(
        () => retainedAssets(history, current.assets),
        [history, current.assets],
    );

    const value = useMemo<HistoryContextValue>(
        () => ({
            canUndo,
            canRedo,
            undoLabel: nextUndo?.label ?? null,
            redoLabel: nextRedo?.label ?? null,
            undo,
            redo,
            addPlacement,
            duplicatePlacement,
            updatePlacement,
            deletePlacement,
            reorderPlacement,
            removePhoto,
            canRemovePhotos: !isProcessing,
            reset,
            retainedAssets: retained,
        }),
        [
            canUndo,
            canRedo,
            nextUndo,
            nextRedo,
            undo,
            redo,
            addPlacement,
            duplicatePlacement,
            updatePlacement,
            deletePlacement,
            reorderPlacement,
            removePhoto,
            isProcessing,
            reset,
            retained,
        ],
    );

    return <HistoryContext value={value}>{props.children}</HistoryContext>;
}

function labelForChanges(changes: PlacementChanges): string {
    if (changes.crop !== undefined) {
        return 'Crop photo';
    }
    if (changes.width !== undefined || changes.rotation !== undefined) {
        return 'Resize or rotate photo';
    }
    return 'Move photo';
}
