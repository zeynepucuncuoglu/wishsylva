import {
    isSameDocument,
    type DocumentState,
    type HistoryEntry,
} from './history';

/**
 * The latest document for undoable steps.
 *
 * The UI's rendered document lags behind steps made before React
 * re-renders (several edits in one event or tick). Computing each step from
 * the rendered document would base the second step on stale data: its
 * result would drop the first step's change and both history entries would
 * share the same "before". The tracker advances with every step, and is
 * re-synced to the rendered document after each render (which then
 * contains all applied steps plus any outside changes such as uploads).
 */
export interface StepTracker {
    /** The document the next step or undo/redo starts from. */
    readonly latest: () => DocumentState;
    /** Call after each render with the document the UI shows. */
    readonly sync: (rendered: DocumentState) => void;
    /**
     * Applies one undoable step to the latest document. Returns the
     * history entry, or null when nothing changed.
     */
    readonly step: (
        label: string,
        transform: (doc: DocumentState) => DocumentState,
    ) => HistoryEntry | null;
    /** Moves to a document produced outside step(), e.g. by undo/redo. */
    readonly moveTo: (doc: DocumentState) => void;
}

export function createStepTracker(initial: DocumentState): StepTracker {
    let latest = initial;
    return {
        latest: () => latest,
        sync: (rendered) => {
            latest = rendered;
        },
        step: (label, transform) => {
            const before = latest;
            const after = transform(before);
            if (after === before || isSameDocument(before, after)) {
                return null;
            }
            latest = after;
            return { label, before, after };
        },
        moveTo: (doc) => {
            latest = doc;
        },
    };
}
