import { describe, expect, it } from 'vitest';
import { testAsset } from '../../test/assets';
import { FULL_CROP } from '../placements/crop';
import {
    createPlacementOnScreen,
    duplicatePlacement,
} from '../placements/create';
import type { Placement } from '../placements/types';
import {
    EMPTY_HISTORY,
    MAX_HISTORY_ENTRIES,
    applyTransition,
    changesAssets,
    isSameDocument,
    recordEntry,
    retainedAssets,
    type DocumentState,
    type HistoryEntry,
    type HistoryState,
} from './history';
import { applyBoardAction, removeAsset } from './operations';

const a = testAsset('a');
const b = testAsset('b');
const c = testAsset('c');

function placement(id: string, assetId: string, centerX = 0.5): Placement {
    return {
        id,
        assetId,
        centerX,
        centerY: 1,
        width: 0.4,
        rotation: 0,
        crop: FULL_CROP,
    };
}

function doc(
    assets = [a, b],
    placements = [placement('pa', 'a'), placement('pb', 'b')],
): DocumentState {
    return {
        assets,
        placements,
        seenAssetIds: new Set(assets.map((asset) => asset.id)),
    };
}

function entry(before: DocumentState, after: DocumentState): HistoryEntry {
    return { label: 'test', before, after };
}

describe('history entries', () => {
    it('clears redo on a new entry and stays bounded', () => {
        let history: HistoryState = {
            past: [],
            future: [entry(doc(), doc())],
        };
        history = recordEntry(history, entry(doc(), doc()));
        expect(history.future).toEqual([]);

        for (let i = 0; i < MAX_HISTORY_ENTRIES + 10; i++) {
            history = recordEntry(history, entry(doc(), doc()));
        }
        expect(history.past).toHaveLength(MAX_HISTORY_ENTRIES);
    });

    it('detects whether an entry adds or removes photos', () => {
        const before = doc();
        expect(changesAssets(entry(before, removeAsset(before, 'a')))).toBe(
            true,
        );
        expect(
            changesAssets(
                entry(
                    before,
                    applyBoardAction(before, {
                        type: 'placement-deleted',
                        id: 'pa',
                    }),
                ),
            ),
        ).toBe(false);
    });

    it('treats value-equal placements as the same document', () => {
        const before = doc();
        const moved = applyBoardAction(before, {
            type: 'placement-updated',
            id: 'pa',
            changes: { centerX: 0.5 },
        });
        expect(moved).not.toBe(before);
        expect(isSameDocument(before, moved)).toBe(true);
        const reallyMoved = applyBoardAction(before, {
            type: 'placement-updated',
            id: 'pa',
            changes: { centerX: 0.7 },
        });
        expect(isSameDocument(before, reallyMoved)).toBe(false);
    });
});

describe('undo/redo transitions', () => {
    it('undoes and redoes a move', () => {
        const before = doc();
        const after = applyBoardAction(before, {
            type: 'placement-updated',
            id: 'pa',
            changes: { centerX: 2, rotation: 30 },
        });
        const undone = applyTransition(after, after, before);
        expect(isSameDocument(undone, before)).toBe(true);
        const redone = applyTransition(undone, before, after);
        expect(isSameDocument(redone, after)).toBe(true);
    });

    it('undoes deletion back to the same layer position', () => {
        const before = doc(
            [a, b],
            [placement('p1', 'a'), placement('p2', 'b'), placement('p3', 'a')],
        );
        const after = applyBoardAction(before, {
            type: 'placement-deleted',
            id: 'p2',
        });
        const undone = applyTransition(after, after, before);
        expect(undone.placements.map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
    });

    it('undoes layer order changes', () => {
        const before = doc();
        const after = applyBoardAction(before, {
            type: 'placement-reordered',
            id: 'pa',
            direction: 'front',
            assetAspectRatios: new Map(),
        });
        expect(after.placements.map((p) => p.id)).toEqual(['pb', 'pa']);
        const undone = applyTransition(after, after, before);
        expect(undone.placements.map((p) => p.id)).toEqual(['pa', 'pb']);
    });

    it('undoes a photo removal with its placements, position and seen state', () => {
        const before = doc(
            [a, b, c],
            [placement('pa', 'a'), placement('pb', 'b'), placement('pb2', 'b')],
        );
        const after = removeAsset(before, 'b');
        expect(after.assets.map((x) => x.id)).toEqual(['a', 'c']);
        expect(after.placements.map((p) => p.id)).toEqual(['pa']);
        expect(after.seenAssetIds.has('b')).toBe(false);

        const undone = applyTransition(after, after, before);
        expect(undone.assets).toEqual([a, b, c]);
        // The very same asset object (no copies of image data).
        expect(undone.assets[1]).toBe(b);
        expect(undone.placements.map((p) => p.id)).toEqual(['pa', 'pb', 'pb2']);
        expect(undone.seenAssetIds.has('b')).toBe(true);
    });

    it('keeps photos uploaded (and auto-placed) after the undone step', () => {
        const before = doc([a], [placement('pa', 'a')]);
        const after = applyBoardAction(before, {
            type: 'placement-updated',
            id: 'pa',
            changes: { centerX: 3 },
        });
        // Later, outside history: photo c uploaded and auto-scattered.
        const current: DocumentState = {
            assets: [a, c],
            placements: [...after.placements, placement('pc', 'c')],
            seenAssetIds: new Set(['a', 'c']),
        };
        const undone = applyTransition(current, after, before);
        expect(undone.assets).toEqual([a, c]);
        expect(undone.placements.map((p) => [p.id, p.centerX])).toEqual([
            ['pa', 0.5],
            ['pc', 0.5],
        ]);
        expect([...undone.seenAssetIds].sort()).toEqual(['a', 'c']);
    });

    it('returns the current arrays when nothing changes', () => {
        const current = doc();
        const next = applyTransition(current, current, current);
        expect(next.assets).toBe(current.assets);
        expect(next.placements).toBe(current.placements);
    });

    it('undoes creation and duplication', () => {
        const before = doc([a], [placement('pa', 'a')]);
        const geometry = {
            screen: { x: 0, y: 0, width: 1, height: 2 },
            frame: { x: -0.1, y: -0.1, width: 1.2, height: 2.2 },
            screenCornerRadius: 0.1,
            frameCornerRadius: 0.2,
            cutout: 'none' as const,
        };
        const created = createPlacementOnScreen(
            a,
            geometry,
            () => 0.5,
            () => 'new',
        );
        expect(created).toMatchObject({
            centerX: 0.5,
            centerY: 1,
            crop: FULL_CROP,
        });
        const copy = duplicatePlacement(before.placements[0], () => 'copy');
        expect(copy.centerX).toBeCloseTo(0.56);

        const after = applyBoardAction(
            applyBoardAction(before, {
                type: 'placement-added',
                placement: created,
            }),
            { type: 'placement-added', placement: copy },
        );
        const undone = applyTransition(after, after, before);
        expect(undone.placements.map((p) => p.id)).toEqual(['pa']);
    });
});

describe('retainedAssets', () => {
    it('lists removed photos still reachable through history', () => {
        const before = doc([a, b]);
        const after = removeAsset(before, 'b');
        const history = recordEntry(EMPTY_HISTORY, entry(before, after));
        expect(retainedAssets(history, after.assets)).toEqual([b]);
        // Once restored, nothing is retained separately.
        expect(retainedAssets(history, before.assets)).toEqual([]);
        // Once the entry is gone, the photo is released.
        expect(retainedAssets(EMPTY_HISTORY, after.assets)).toEqual([]);
    });
});
