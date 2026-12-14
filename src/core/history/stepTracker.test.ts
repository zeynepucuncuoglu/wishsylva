import { describe, expect, it } from 'vitest';
import { testAsset } from '../../test/assets';
import { FULL_CROP } from '../placements/crop';
import type { Placement } from '../placements/types';
import {
    EMPTY_HISTORY,
    applyTransition,
    recordEntry,
    type DocumentState,
    type HistoryState,
} from './history';
import { applyBoardAction } from './operations';
import { createStepTracker } from './stepTracker';

const a = testAsset('a');

function placement(id: string, centerX: number): Placement {
    return {
        id,
        assetId: 'a',
        centerX,
        centerY: 1,
        width: 0.4,
        rotation: 0,
        crop: FULL_CROP,
    };
}

const initial: DocumentState = {
    assets: [a],
    placements: [placement('p1', 0), placement('p2', 2)],
    seenAssetIds: new Set(['a']),
};

const move = (id: string, centerX: number) => (doc: DocumentState) =>
    applyBoardAction(doc, {
        type: 'placement-updated',
        id,
        changes: { centerX },
    });

const xOf = (doc: DocumentState, id: string) =>
    doc.placements.find((p) => p.id === id)?.centerX;

describe('createStepTracker', () => {
    // Regression: two edits before React re-rendered used to start from
    // the same stale rendered document, so the second dropped the first
    // edit and both history entries shared one "before".
    it('chains steps made before a re-render', () => {
        const tracker = createStepTracker(initial);
        const first = tracker.step('Move p1', move('p1', 0.3));
        const second = tracker.step('Move p2', move('p2', 0.7));
        expect(first).not.toBeNull();
        expect(second).not.toBeNull();
        if (first === null || second === null) return;

        expect(second.before).toBe(first.after);
        expect(xOf(second.after, 'p1')).toBe(0.3); // first edit kept
        expect(xOf(second.after, 'p2')).toBe(0.7);
        expect(tracker.latest()).toBe(second.after);

        // Both entries are recorded, and undoing them in order restores
        // each previous state exactly.
        let history: HistoryState = recordEntry(EMPTY_HISTORY, first);
        history = recordEntry(history, second);
        expect(history.past).toHaveLength(2);
        const undoneOnce = applyTransition(
            second.after,
            second.after,
            second.before,
        );
        expect(xOf(undoneOnce, 'p1')).toBe(0.3);
        expect(xOf(undoneOnce, 'p2')).toBe(2);
        const undoneTwice = applyTransition(
            undoneOnce,
            first.after,
            first.before,
        );
        expect(xOf(undoneTwice, 'p1')).toBe(0);
        expect(xOf(undoneTwice, 'p2')).toBe(2);
    });

    it('returns null and keeps the document when nothing changes', () => {
        const tracker = createStepTracker(initial);
        expect(tracker.step('No-op', (doc) => doc)).toBeNull();
        expect(tracker.step('Same', move('p1', 0))).toBeNull();
        expect(tracker.latest()).toBe(initial);
    });

    it('builds an edit made right after undo on the undone document', () => {
        const tracker = createStepTracker(initial);
        const first = tracker.step('Move p1', move('p1', 0.3));
        if (first === null) throw new Error('expected a step');
        const undone = applyTransition(
            tracker.latest(),
            first.after,
            first.before,
        );
        tracker.moveTo(undone);
        const next = tracker.step('Move p2', move('p2', 0.7));
        expect(next?.before).toBe(undone);
        expect(xOf(next!.after, 'p1')).toBe(0);
    });

    it('follows the rendered document after a re-render', () => {
        const tracker = createStepTracker(initial);
        tracker.step('Move p1', move('p1', 0.3));
        // e.g. an upload finished and the UI re-rendered with it.
        const rendered: DocumentState = {
            ...tracker.latest(),
            assets: [a, testAsset('b')],
        };
        tracker.sync(rendered);
        const next = tracker.step('Move p2', move('p2', 0.7));
        expect(next?.before).toBe(rendered);
        expect(next?.after.assets).toHaveLength(2);
    });
});
