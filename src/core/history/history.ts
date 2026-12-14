/**
 * Session undo/redo history for the project document (photos + board).
 *
 * Entries are snapshots of immutable state: they hold REFERENCES to the
 * same PhotoAsset and Placement objects the app uses, so no image data is
 * ever copied. Undo/redo apply the recorded transition by id, so changes
 * that are not part of the history (photos uploaded later and their
 * automatic placements) are kept.
 */
import type { PhotoAsset } from '../images/types';
import type { Placement } from '../placements/types';

export interface DocumentState {
    /** Photo library order. */
    readonly assets: readonly PhotoAsset[];
    /** Bottom to top. */
    readonly placements: readonly Placement[];
    readonly seenAssetIds: ReadonlySet<string>;
}

export interface HistoryEntry {
    /** What the user did, e.g. "Move photo" (for button titles). */
    readonly label: string;
    readonly before: DocumentState;
    readonly after: DocumentState;
}

export interface HistoryState {
    /** Oldest first. */
    readonly past: readonly HistoryEntry[];
    /** Next redo first. */
    readonly future: readonly HistoryEntry[];
}

/** Bounded so retained photos and snapshots cannot grow without limit. */
export const MAX_HISTORY_ENTRIES = 50;

export const EMPTY_HISTORY: HistoryState = { past: [], future: [] };

/** Adds a completed action; clears redo; drops the oldest beyond the limit. */
export function recordEntry(
    history: HistoryState,
    entry: HistoryEntry,
): HistoryState {
    const past = [...history.past, entry];
    return {
        past: past.slice(Math.max(0, past.length - MAX_HISTORY_ENTRIES)),
        future: [],
    };
}

/**
 * Applies the transition `from` → `to` to `current`:
 * - items (by id) present in `from` or `to` take their `to` state/order;
 * - items in neither (unrelated later additions) are kept, after them.
 */
export function applyTransition(
    current: DocumentState,
    from: DocumentState,
    to: DocumentState,
): DocumentState {
    const seenAssetIds = new Set(to.seenAssetIds);
    for (const id of current.seenAssetIds) {
        if (!from.seenAssetIds.has(id)) {
            seenAssetIds.add(id);
        }
    }
    return {
        assets: mergeById(current.assets, from.assets, to.assets),
        placements: mergeById(
            current.placements,
            from.placements,
            to.placements,
        ),
        seenAssetIds,
    };
}

function mergeById<T extends { readonly id: string }>(
    current: readonly T[],
    from: readonly T[],
    to: readonly T[],
): readonly T[] {
    const touched = new Set<string>();
    for (const item of from) touched.add(item.id);
    for (const item of to) touched.add(item.id);
    const merged = [...to, ...current.filter((item) => !touched.has(item.id))];
    return sameItems(merged, current) ? current : merged;
}

function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
    return a.length === b.length && a.every((item, index) => item === b[index]);
}

export function sameAssets(
    a: readonly PhotoAsset[],
    b: readonly PhotoAsset[],
): boolean {
    return sameItems(a, b);
}

/** True when the two states would look and save the same. */
export function isSameDocument(a: DocumentState, b: DocumentState): boolean {
    return (
        sameAssets(a.assets, b.assets) &&
        a.placements.length === b.placements.length &&
        a.placements.every((p, index) =>
            samePlacement(p, b.placements[index]),
        ) &&
        a.seenAssetIds.size === b.seenAssetIds.size &&
        [...a.seenAssetIds].every((id) => b.seenAssetIds.has(id))
    );
}

function samePlacement(a: Placement, b: Placement): boolean {
    return (
        a === b ||
        (a.id === b.id &&
            a.assetId === b.assetId &&
            a.centerX === b.centerX &&
            a.centerY === b.centerY &&
            a.width === b.width &&
            a.rotation === b.rotation &&
            a.crop.x === b.crop.x &&
            a.crop.y === b.crop.y &&
            a.crop.width === b.crop.width &&
            a.crop.height === b.crop.height)
    );
}

/** Whether undoing/redoing the entry adds or removes photos. */
export function changesAssets(entry: HistoryEntry): boolean {
    return !sameAssets(entry.before.assets, entry.after.assets);
}

/**
 * Photos that are no longer in the project but can still come back through
 * undo/redo. They must stay stored; everything else may be released.
 */
export function retainedAssets(
    history: HistoryState,
    current: readonly PhotoAsset[],
): PhotoAsset[] {
    const currentIds = new Set(current.map((asset) => asset.id));
    const retained = new Map<string, PhotoAsset>();
    for (const entry of [...history.past, ...history.future]) {
        for (const asset of [...entry.before.assets, ...entry.after.assets]) {
            if (!currentIds.has(asset.id)) {
                retained.set(asset.id, asset);
            }
        }
    }
    return [...retained.values()];
}
