import { describe, expect, it } from 'vitest';
import {
    boardReducer,
    canReorder,
    initialBoardState,
    reorder,
} from './boardReducer';
import type { BoardState } from './boardReducer';
import {
    aspectRatioOf,
    aspectRatiosById,
    initialPlacementWidth,
    placementBounds,
    placementHeight,
    placementsOverlap,
    unionRects,
} from './geometry';
import { FULL_CROP } from './crop';
import { scatterAroundFrame } from './scatter';
import type { Placement } from './types';

function placement(id: string, assetId = 'a', overrides = {}): Placement {
    return {
        id,
        assetId,
        centerX: 0.5,
        centerY: 1,
        width: 0.4,
        rotation: 0,
        crop: FULL_CROP,
        ...overrides,
    };
}

function stateWith(...placements: Placement[]): BoardState {
    return {
        placements,
        seenAssetIds: new Set(placements.map((p) => p.assetId)),
        autoPlacementVersion: 0,
    };
}

function ids(state: BoardState | readonly Placement[]): string[] {
    const list = 'placements' in state ? state.placements : state;
    return list.map((p) => p.id);
}

describe('placement geometry', () => {
    it('sizes new placements by their longest edge', () => {
        expect(initialPlacementWidth(2, 0.4)).toBe(0.4);
        expect(initialPlacementWidth(0.5, 0.4)).toBe(0.2);
        expect(placementHeight(0.4, 2)).toBe(0.2);
    });

    it('rejects impossible asset dimensions', () => {
        expect(() => aspectRatioOf({ width: 0, height: 10 })).toThrow(
            RangeError,
        );
        expect(aspectRatioOf({ width: 400, height: 300 })).toBeCloseTo(4 / 3);
    });

    it('computes the bounds of an unrotated placement', () => {
        expect(placementBounds(placement('p'), 2)).toEqual({
            x: 0.3,
            y: 0.9,
            width: 0.4,
            height: 0.2,
        });
    });

    it('swaps the extents of a placement rotated by 90°', () => {
        const bounds = placementBounds(
            placement('p', 'a', { rotation: 90 }),
            2,
        );
        expect(bounds.width).toBeCloseTo(0.2, 12);
        expect(bounds.height).toBeCloseTo(0.4, 12);
        expect(bounds.x + bounds.width / 2).toBeCloseTo(0.5, 12);
    });

    it('grows the bounds of a placement rotated by 45°', () => {
        const bounds = placementBounds(
            placement('p', 'a', { rotation: 45 }),
            1,
        );
        expect(bounds.width).toBeCloseTo(0.4 * Math.SQRT2, 12);
    });

    it('unions rectangles', () => {
        expect(
            unionRects([
                { x: 0, y: 0, width: 1, height: 1 },
                { x: -1, y: 2, width: 1, height: 1 },
            ]),
        ).toEqual({ x: -1, y: 0, width: 2, height: 3 });
        expect(unionRects([])).toBeNull();
    });
});

describe('scatterAroundFrame', () => {
    const frame = { x: -0.05, y: -0.05, width: 1.1, height: 2.26 };
    let counter = 0;
    const options = {
        frame,
        startIndex: 0,
        random: () => 0.5,
        createId: () => `p${++counter}`,
    };

    it('alternates photos left and right of the device, outside the frame', () => {
        const placements = scatterAroundFrame(
            [
                { assetId: 'a', aspectRatio: 4 / 3 },
                { assetId: 'b', aspectRatio: 3 / 4 },
                { assetId: 'c', aspectRatio: 1 },
            ],
            options,
        );

        expect(placements.map((p) => p.assetId)).toEqual(['a', 'b', 'c']);
        const [left, right, leftAgain] = placements.map((p, i) =>
            placementBounds(p, [4 / 3, 3 / 4, 1][i]),
        );
        expect(left.x + left.width).toBeLessThanOrEqual(frame.x);
        expect(right.x).toBeGreaterThanOrEqual(frame.x + frame.width);
        expect(leftAgain.x + leftAgain.width).toBeLessThanOrEqual(frame.x);
    });

    it('keeps photos vertically within the device height', () => {
        for (const value of [0, 0.999]) {
            const [p] = scatterAroundFrame([{ assetId: 'a', aspectRatio: 1 }], {
                ...options,
                random: () => value,
            });
            const bounds = placementBounds(p, 1);
            expect(bounds.y).toBeGreaterThanOrEqual(frame.y - 0.05);
            expect(bounds.y + bounds.height).toBeLessThanOrEqual(
                frame.y + frame.height + 0.05,
            );
        }
    });

    it('limits the random tilt', () => {
        for (const value of [0, 0.999]) {
            const [p] = scatterAroundFrame([{ assetId: 'a', aspectRatio: 1 }], {
                ...options,
                random: () => value,
            });
            expect(Math.abs(p.rotation)).toBeLessThanOrEqual(10);
        }
    });

    /** Small deterministic PRNG (mulberry32) for scatter tests. */
    function seeded(seed: number): () => number {
        let t = seed;
        return () => {
            t = (t + 0x6d2b79f5) | 0;
            let r = Math.imul(t ^ (t >>> 15), 1 | t);
            r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
            return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
        };
    }

    const overlaps = (a: Placement, b: Placement) => {
        const ra = placementBounds(a, 1);
        const rb = placementBounds(b, 1);
        return (
            Math.min(ra.x + ra.width, rb.x + rb.width) > Math.max(ra.x, rb.x) &&
            Math.min(ra.y + ra.height, rb.y + rb.height) > Math.max(ra.y, rb.y)
        );
    };

    it('spreads photos out when the band has room', () => {
        const items = ['a', 'b', 'c', 'd'].map((assetId) => ({
            assetId,
            aspectRatio: 1,
        }));
        for (let seed = 1; seed <= 50; seed++) {
            const [l1, r1, l2, r2] = scatterAroundFrame(items, {
                ...options,
                random: seeded(seed),
            });
            expect(overlaps(l1, l2)).toBe(false);
            expect(overlaps(r1, r2)).toBe(false);
        }
    });

    it('avoids photos already on the board without moving them', () => {
        // The left band's upper half is taken by an existing photo.
        const occupied = [{ x: -1, y: -0.05, width: 0.95, height: 1.2 }];
        const before = structuredClone(occupied);
        for (let seed = 1; seed <= 20; seed++) {
            const [p] = scatterAroundFrame([{ assetId: 'a', aspectRatio: 1 }], {
                ...options,
                random: seeded(seed),
                occupied,
            });
            expect(placementBounds(p, 1).y).toBeGreaterThanOrEqual(1.15);
        }
        expect(occupied).toEqual(before);
    });

    describe('with a wide workspace area', () => {
        // Visible workspace around the device on a desktop screen.
        const area = { x: -1.6, y: -0.05, width: 4.2, height: 2.26 };
        const aspects = [4 / 3, 3 / 4, 1, 16 / 9, 4 / 5];
        const itemsOf = (count: number) =>
            Array.from({ length: count }, (_, i) => ({
                assetId: `a${i}`,
                aspectRatio: aspects[i % aspects.length],
            }));
        const boundsOf = (placements: readonly Placement[]) =>
            placements.map((p, i) =>
                placementBounds(p, aspects[i % aspects.length]),
            );

        it('spreads photos across both sides, inside the area and off the device', () => {
            for (let seed = 1; seed <= 20; seed++) {
                const bounds = boundsOf(
                    scatterAroundFrame(itemsOf(20), {
                        ...options,
                        area,
                        random: seeded(seed),
                    }),
                );
                for (const b of bounds) {
                    const left = b.x + b.width <= frame.x;
                    const right = b.x >= frame.x + frame.width;
                    expect(left || right).toBe(true);
                    expect(b.x).toBeGreaterThanOrEqual(area.x - 1e-9);
                    expect(b.x + b.width).toBeLessThanOrEqual(
                        area.x + area.width + 1e-9,
                    );
                    expect(b.y).toBeGreaterThanOrEqual(area.y - 1e-9);
                    expect(b.y + b.height).toBeLessThanOrEqual(
                        area.y + area.height + 1e-9,
                    );
                }
                // Uses the width: photos reach well past the old narrow bands.
                expect(Math.min(...bounds.map((b) => b.x))).toBeLessThan(
                    frame.x - 1.2,
                );
                expect(
                    Math.max(...bounds.map((b) => b.x + b.width)),
                ).toBeGreaterThan(frame.x + frame.width + 1.2);
            }
        });

        it('keeps 5, 10 and 20 photos from overlapping', () => {
            for (const count of [5, 10, 20]) {
                let overlapping = 0;
                for (let seed = 1; seed <= 20; seed++) {
                    const placements = scatterAroundFrame(itemsOf(count), {
                        ...options,
                        area,
                        random: seeded(seed),
                    });
                    for (let i = 0; i < count; i++) {
                        for (let j = i + 1; j < count; j++) {
                            if (
                                placementsOverlap(
                                    placements[i],
                                    aspects[i % aspects.length],
                                    placements[j],
                                    aspects[j % aspects.length],
                                )
                            ) {
                                overlapping++;
                            }
                        }
                    }
                }
                // At most an occasional touching pair across 20 layouts.
                expect(overlapping).toBeLessThanOrEqual(count === 20 ? 3 : 0);
            }
        });

        it('starts a large batch smaller, but never below a minimum', () => {
            const few = scatterAroundFrame(itemsOf(5), { ...options, area });
            const many = scatterAroundFrame(itemsOf(50), {
                ...options,
                area,
                random: seeded(1),
            });
            // Square photos (index 2) show the long edge directly.
            expect(few[2].width).toBeCloseTo(0.42);
            expect(many[2].width).toBeLessThan(0.42);
            expect(many[2].width).toBeGreaterThanOrEqual(0.26);
        });

        it('extends a narrow area to a minimum band beside the device', () => {
            const narrow = { x: -0.25, y: -0.05, width: 1.5, height: 2.26 };
            const [left, right] = scatterAroundFrame(itemsOf(2), {
                ...options,
                area: narrow,
                random: () => 0,
            });
            // The far edge of each band, past the visible area.
            expect(left.centerX).toBeLessThan(narrow.x);
            expect(right.centerX).toBeGreaterThan(
                narrow.x + narrow.width - 0.2,
            );
        });
    });

    it('continues alternation from startIndex', () => {
        const [p] = scatterAroundFrame([{ assetId: 'a', aspectRatio: 1 }], {
            ...options,
            startIndex: 1,
        });
        expect(p.centerX).toBeGreaterThan(frame.x + frame.width);
    });
});

describe('boardReducer', () => {
    it('adds auto placements and records seen assets', () => {
        const next = boardReducer(initialBoardState, {
            type: 'assets-synced',
            presentAssetIds: new Set(['a', 'b']),
            autoPlacements: [placement('p1', 'a'), placement('p2', 'b')],
        });
        expect(ids(next)).toEqual(['p1', 'p2']);
        expect([...next.seenAssetIds]).toEqual(['a', 'b']);
        expect(next.autoPlacementVersion).toBe(1);
    });

    it('auto-places an asset only once when the same sync repeats', () => {
        const action = {
            type: 'assets-synced',
            presentAssetIds: new Set(['a']),
            autoPlacements: [placement('p1', 'a')],
        } as const;
        const once = boardReducer(initialBoardState, action);
        const twice = boardReducer(once, {
            ...action,
            autoPlacements: [placement('p2', 'a')],
        });
        expect(ids(twice)).toEqual(['p1']);
        expect(twice).toBe(once);
    });

    it('removes every placement of a deleted asset and forgets it', () => {
        const state = stateWith(
            placement('p1', 'a'),
            placement('p2', 'b'),
            placement('p3', 'a'),
        );
        const next = boardReducer(state, {
            type: 'assets-synced',
            presentAssetIds: new Set(['b']),
            autoPlacements: [],
        });
        expect(ids(next)).toEqual(['p2']);
        expect([...next.seenAssetIds]).toEqual(['b']);
        expect(next.autoPlacementVersion).toBe(0);
    });

    it('supports several independent placements of the same asset', () => {
        let state = stateWith(placement('p1', 'a'));
        state = boardReducer(state, {
            type: 'placement-added',
            placement: placement('p2', 'a', { centerX: 2 }),
        });
        state = boardReducer(state, {
            type: 'placement-updated',
            id: 'p1',
            changes: { width: 0.8 },
        });
        expect(state.placements).toMatchObject([
            { id: 'p1', assetId: 'a', width: 0.8, centerX: 0.5 },
            { id: 'p2', assetId: 'a', width: 0.4, centerX: 2 },
        ]);
    });

    it('updates position, size and rotation of one placement', () => {
        const state = stateWith(placement('p1'), placement('p2'));
        const next = boardReducer(state, {
            type: 'placement-updated',
            id: 'p2',
            changes: { centerX: -1, centerY: 3, width: 0.2, rotation: 33 },
        });
        expect(next.placements[1]).toEqual(
            placement('p2', 'a', {
                centerX: -1,
                centerY: 3,
                width: 0.2,
                rotation: 33,
            }),
        );
        expect(next.placements[0]).toBe(state.placements[0]);
    });

    it('ignores updates and deletes for unknown ids', () => {
        const state = stateWith(placement('p1'));
        expect(
            boardReducer(state, {
                type: 'placement-updated',
                id: 'nope',
                changes: { width: 1 },
            }),
        ).toBe(state);
        expect(
            boardReducer(state, { type: 'placement-deleted', id: 'nope' }),
        ).toBe(state);
    });

    it('deletes a placement without forgetting its asset', () => {
        const state = stateWith(placement('p1', 'a'));
        const next = boardReducer(state, {
            type: 'placement-deleted',
            id: 'p1',
        });
        expect(next.placements).toEqual([]);
        expect(next.seenAssetIds.has('a')).toBe(true);
    });

    it.each([
        { width: 0 },
        { width: -1 },
        { centerX: Number.NaN },
        { rotation: Number.POSITIVE_INFINITY },
    ])('throws for invalid geometry %o', (changes) => {
        const state = stateWith(placement('p1'));
        expect(() =>
            boardReducer(state, {
                type: 'placement-updated',
                id: 'p1',
                changes,
            }),
        ).toThrow(RangeError);
    });

    it('throws for a duplicate placement id', () => {
        const state = stateWith(placement('p1'));
        expect(() =>
            boardReducer(state, {
                type: 'placement-added',
                placement: placement('p1'),
            }),
        ).toThrow();
    });
});

describe('reorder', () => {
    // All four share one position, so each overlaps every other.
    const list = ['a', 'b', 'c', 'd'].map((id) => placement(id));
    const ratios = new Map([['a', 1]]);

    it.each([
        ['b', 'front', ['a', 'c', 'd', 'b']],
        ['c', 'back', ['c', 'a', 'b', 'd']],
        ['b', 'forward', ['a', 'c', 'b', 'd']],
        ['c', 'backward', ['a', 'c', 'b', 'd']],
    ] as const)('moves %s %s', (id, direction, expected) => {
        expect(ids(reorder(list, id, direction, ratios))).toEqual(expected);
    });

    it.each([
        ['d', 'front'],
        ['d', 'forward'],
        ['a', 'back'],
        ['a', 'backward'],
        ['missing', 'front'],
    ] as const)('returns the same array when %s cannot move %s', (id, dir) => {
        expect(reorder(list, id, dir, ratios)).toBe(list);
    });

    // Regression: the initial scatter alternates left/right of the device,
    // so the next placement in the stack is usually on the other side.
    // Raise/Lower used to step past it, changing nothing visible, so a
    // second click was needed.
    describe('visible steps', () => {
        const left = { centerX: -0.5 };
        const right = { centerX: 1.5 };
        const scattered = [
            placement('L0', 'a', left),
            placement('R1', 'a', right),
            placement('L2', 'a', { ...left, centerY: 1.1 }),
            placement('R3', 'a', right),
            placement('L4', 'a', { ...left, centerY: 0.9 }),
        ];

        it('raises past the next overlapping placement in one step', () => {
            expect(ids(reorder(scattered, 'L0', 'forward', ratios))).toEqual([
                'R1',
                'L2',
                'L0',
                'R3',
                'L4',
            ]);
        });

        it('lowers past the next overlapping placement in one step', () => {
            expect(ids(reorder(scattered, 'L4', 'backward', ratios))).toEqual([
                'L0',
                'R1',
                'L4',
                'L2',
                'R3',
            ]);
        });

        it('moves exactly one visible layer per step', () => {
            const once = reorder(scattered, 'L0', 'forward', ratios);
            const twice = reorder(once, 'L0', 'forward', ratios);
            expect(ids(twice)).toEqual(['R1', 'L2', 'R3', 'L4', 'L0']);
        });

        it('changes nothing when no placement above or below overlaps', () => {
            expect(reorder(scattered, 'L4', 'forward', ratios)).toBe(scattered);
            expect(reorder(scattered, 'R1', 'backward', ratios)).toBe(
                scattered,
            );
        });

        it('ignores placements whose asset ratio is unknown', () => {
            const list2 = [placement('p'), placement('q', 'gone')];
            expect(reorder(list2, 'p', 'forward', ratios)).toBe(list2);
        });

        it('still moves to the front or back in one step', () => {
            expect(ids(reorder(scattered, 'L0', 'front', ratios))).toEqual([
                'R1',
                'L2',
                'R3',
                'L4',
                'L0',
            ]);
            expect(ids(reorder(scattered, 'R3', 'back', ratios))).toEqual([
                'R3',
                'L0',
                'R1',
                'L2',
                'L4',
            ]);
        });

        it('reports whether a step is possible', () => {
            expect(canReorder(scattered, 'L0', 'forward', ratios)).toBe(true);
            expect(canReorder(scattered, 'L4', 'forward', ratios)).toBe(false);
            expect(canReorder(scattered, 'R1', 'backward', ratios)).toBe(false);
            expect(canReorder(scattered, 'R3', 'backward', ratios)).toBe(true);
        });

        it('builds the ratio map from assets', () => {
            expect([
                ...aspectRatiosById([{ id: 'x', width: 400, height: 200 }]),
            ]).toEqual([['x', 2]]);
        });

        it('goes through the reducer with the same result', () => {
            const next = boardReducer(stateWith(...scattered), {
                type: 'placement-reordered',
                id: 'L0',
                direction: 'forward',
                assetAspectRatios: ratios,
            });
            expect(ids(next)).toEqual(['R1', 'L2', 'L0', 'R3', 'L4']);
        });
    });
    it('rejects an invalid crop', () => {
        const state = stateWith(placement('p1'));
        expect(() =>
            boardReducer(state, {
                type: 'placement-updated',
                id: 'p1',
                changes: { crop: { x: 0.5, y: 0, width: 0.8, height: 1 } },
            }),
        ).toThrow(RangeError);
    });

    it('replaces the board and asks the view to re-fit', () => {
        const state = stateWith(placement('p1', 'a'));
        const next = boardReducer(state, {
            type: 'board-replaced',
            placements: [placement('q1', 'b')],
            seenAssetIds: new Set(['c']),
            refitView: true,
        });
        expect(ids(next)).toEqual(['q1']);
        expect([...next.seenAssetIds].sort()).toEqual(['b', 'c']);
        expect(next.autoPlacementVersion).toBe(state.autoPlacementVersion + 1);
    });

    it('keeps the view when replacing for undo/redo', () => {
        const state = stateWith(placement('p1'));
        const next = boardReducer(state, {
            type: 'board-replaced',
            placements: [],
            seenAssetIds: new Set(),
            refitView: false,
        });
        expect(next.autoPlacementVersion).toBe(state.autoPlacementVersion);
    });

    it('rejects a replaced board with duplicate ids', () => {
        expect(() =>
            boardReducer(initialBoardState, {
                type: 'board-replaced',
                placements: [placement('p'), placement('p')],
                seenAssetIds: new Set(),
                refitView: false,
            }),
        ).toThrow();
    });
});

describe('placementsOverlap', () => {
    const at = (overrides: Partial<Placement>) =>
        placement('p', 'a', { width: 1, centerX: 0, centerY: 0, ...overrides });

    it('detects overlapping and separate rectangles', () => {
        expect(placementsOverlap(at({}), 1, at({ centerX: 0.9 }), 1)).toBe(
            true,
        );
        expect(placementsOverlap(at({}), 1, at({ centerX: 1.1 }), 1)).toBe(
            false,
        );
    });

    it('does not count touching edges', () => {
        expect(placementsOverlap(at({}), 1, at({ centerX: 1 }), 1)).toBe(false);
    });

    it('uses the rotated shape, not its bounding box', () => {
        // Diagonal neighbours: the 45° square's bounding box reaches the
        // other square, but the square itself does not.
        const rotated = at({ rotation: 45 });
        const corner = at({ centerX: 1.15, centerY: 1.15 });
        expect(placementsOverlap(rotated, 1, corner, 1)).toBe(false);
        const box = placementBounds(rotated, 1);
        expect(box.x + box.width).toBeGreaterThan(0.65); // reaches the other
        expect(box.y + box.height).toBeGreaterThan(0.65);
    });

    it('accounts for the aspect ratio', () => {
        // A 2:1 photo of width 1 is 0.5 tall.
        const below = at({ centerY: 0.6 });
        expect(placementsOverlap(at({}), 2, below, 2)).toBe(false);
        expect(placementsOverlap(at({}), 1, below, 1)).toBe(true);
    });
});
