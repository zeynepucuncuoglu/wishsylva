import { describe, expect, it } from 'vitest';
import { reorder } from '../placements/boardReducer';
import { FULL_CROP } from '../placements/crop';
import { aspectRatiosById } from '../placements/geometry';
import type { Placement } from '../placements/types';
import { deviceProfiles } from '../devices/registry';
import { MAX_EXPORT_PIXELS, planExport } from './planExport';

const resolution = { width: 1170, height: 2532 };

function placement(
    id: string,
    assetId: string,
    overrides: Partial<Placement> = {},
): Placement {
    return {
        id,
        assetId,
        centerX: 0.5,
        centerY: 1,
        width: 0.5,
        rotation: 0,
        crop: FULL_CROP,
        ...overrides,
    };
}

const sizes = new Map([
    ['landscape', { width: 4000, height: 2000 }],
    ['square', { width: 1000, height: 1000 }],
]);

describe('planExport', () => {
    it('draws in the board layer order, including after Raise/Lower', () => {
        // Two overlapping photos on the screen with an off-screen photo
        // between them in the stack (like the alternating initial scatter).
        const board = [
            placement('below', 'square', { centerX: 0.4 }),
            placement('aside', 'square', { centerX: 3 }),
            placement('above', 'landscape', { centerX: 0.6 }),
        ];
        const ratios = aspectRatiosById(
            [...sizes].map(([id, size]) => ({ id, ...size })),
        );
        const drawOrder = (placements: readonly Placement[]) =>
            planExport({
                resolution,
                placements,
                assetSizes: sizes,
            }).operations.map((op) => op.placementId);

        expect(drawOrder(board)).toEqual(['below', 'above']);
        const raised = reorder(board, 'below', 'forward', ratios);
        expect(drawOrder(raised)).toEqual(['above', 'below']);
        const lowered = reorder(raised, 'below', 'backward', ratios);
        expect(drawOrder(lowered)).toEqual(['below', 'above']);
    });

    it('uses the exact device resolution', () => {
        const plan = planExport({
            resolution,
            placements: [],
            assetSizes: sizes,
        });
        expect(plan).toEqual({ width: 1170, height: 2532, operations: [] });
    });

    it('maps device units to export pixels (1 unit = screen width)', () => {
        const plan = planExport({
            resolution,
            placements: [
                placement('p', 'landscape', {
                    centerX: 0.25,
                    centerY: 0.5,
                    width: 0.5,
                    rotation: 90,
                }),
            ],
            assetSizes: sizes,
        });
        const [op] = plan.operations;
        expect(op.centerX).toBeCloseTo(292.5);
        expect(op.centerY).toBeCloseTo(585);
        expect(op.width).toBeCloseTo(585);
        // 2:1 photo → half as tall.
        expect(op.height).toBeCloseTo(292.5);
        expect(op.rotation).toBeCloseTo(Math.PI / 2);
    });

    it('applies the crop to the displayed aspect ratio', () => {
        const crop = { x: 0.25, y: 0, width: 0.5, height: 1 };
        const plan = planExport({
            resolution,
            placements: [placement('p', 'landscape', { crop, width: 0.4 })],
            assetSizes: sizes,
        });
        const [op] = plan.operations;
        expect(op.crop).toBe(crop);
        // Half of a 2:1 image is square.
        expect(op.height).toBeCloseTo(op.width);
    });

    it('keeps layer order and skips photos outside the screen', () => {
        const plan = planExport({
            resolution,
            placements: [
                placement('bottom', 'square'),
                placement('off-left', 'square', { centerX: -1 }),
                placement('edge', 'square', { centerX: 1.2, width: 0.5 }),
                placement('top', 'landscape'),
                placement('below', 'square', { centerY: 3 }),
            ],
            assetSizes: sizes,
        });
        expect(plan.operations.map((op) => op.placementId)).toEqual([
            'bottom',
            'edge',
            'top',
        ]);
    });

    it('includes a rotated photo that only reaches the screen by its corner', () => {
        // Unrotated it would end at x = -0.01; rotated 45° it overlaps.
        const plan = planExport({
            resolution,
            placements: [
                placement('p', 'square', {
                    centerX: -0.11,
                    width: 0.2,
                    rotation: 45,
                }),
            ],
            assetSizes: sizes,
        });
        expect(plan.operations).toHaveLength(1);
    });

    it('skips placements whose asset is missing', () => {
        const plan = planExport({
            resolution,
            placements: [placement('p', 'gone')],
            assetSizes: sizes,
        });
        expect(plan.operations).toEqual([]);
    });

    it('marks the last use of each asset so its image can be released', () => {
        const plan = planExport({
            resolution,
            placements: [
                placement('a1', 'square'),
                placement('b1', 'landscape'),
                placement('a2', 'square'),
            ],
            assetSizes: sizes,
        });
        expect(plan.operations.map((op) => op.isLastUseOfAsset)).toEqual([
            false,
            true,
            true,
        ]);
    });

    it('rejects a non-integer resolution', () => {
        expect(() =>
            planExport({
                resolution: { width: 0, height: 10 },
                placements: [],
                assetSizes: sizes,
            }),
        ).toThrow(RangeError);
    });

    it('rejects a resolution above the pixel limit before any drawing', () => {
        expect(() =>
            planExport({
                resolution: { width: 2100, height: 4096 },
                placements: [placement('p', 'square')],
                assetSizes: sizes,
            }),
        ).toThrow('Export resolution exceeds the pixel limit');
        // The largest allowed size still plans.
        expect(
            planExport({
                resolution: { width: 2898, height: 2898 },
                placements: [],
                assetSizes: sizes,
            }).width,
        ).toBe(2898);
        expect(2898 * 2898).toBeLessThanOrEqual(MAX_EXPORT_PIXELS);
    });

    it('plans every registry device at its exact resolution', () => {
        for (const device of deviceProfiles) {
            const result = planExport({
                resolution: device.resolution,
                placements: [placement('p', 'square')],
                assetSizes: sizes,
            });
            expect(result.width).toBe(device.resolution.width);
            expect(result.height).toBe(device.resolution.height);
            // One device unit is one screen width in pixels, whatever the
            // frame or decorations (the plan never sees them).
            expect(result.operations[0]?.width).toBeCloseTo(
                0.5 * device.resolution.width,
                9,
            );
        }
    });
});
