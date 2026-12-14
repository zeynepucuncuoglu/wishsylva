import { describe, expect, it, vi } from 'vitest';
import type { ExportDrawOp, ExportPlan } from '../../core/export/planExport';
import { FULL_CROP } from '../../core/placements/crop';
import {
    renderWallpaper,
    type DecodedImage,
    type RenderDependencies,
} from './renderWallpaper';

function op(
    placementId: string,
    assetId: string,
    overrides: Partial<ExportDrawOp> = {},
): ExportDrawOp {
    return {
        placementId,
        assetId,
        crop: FULL_CROP,
        centerX: 100,
        centerY: 200,
        width: 50,
        height: 25,
        rotation: 0,
        isLastUseOfAsset: true,
        ...overrides,
    };
}

function plan(...operations: ExportDrawOp[]): ExportPlan {
    return { width: 1170, height: 2532, operations };
}

/** Records canvas calls and decoded-image lifetimes. */
function harness(options: { failDecode?: string; noCanvas?: boolean } = {}) {
    const calls: unknown[][] = [];
    const record =
        (name: string) =>
        (...args: unknown[]) =>
            calls.push([name, ...args]);
    const context = {
        fillStyle: '',
        imageSmoothingEnabled: false,
        imageSmoothingQuality: 'low',
        fillRect: record('fillRect'),
        save: record('save'),
        restore: record('restore'),
        translate: record('translate'),
        rotate: record('rotate'),
        drawImage: record('drawImage'),
    } as unknown as CanvasRenderingContext2D;

    const live = new Set<string>();
    let maxLive = 0;
    const releaseCanvas = vi.fn();
    const decoded: string[] = [];

    const dependencies: RenderDependencies = {
        createCanvas: (width, height) => {
            calls.push(['createCanvas', width, height]);
            if (options.noCanvas) return null;
            return {
                context,
                toBlob: async () => new Blob(['png'], { type: 'image/png' }),
                release: releaseCanvas,
            };
        },
        decodeImage: async (blob) => {
            const name = await blob.text();
            if (name === options.failDecode) {
                throw new Error('decode failed');
            }
            decoded.push(name);
            live.add(name);
            maxLive = Math.max(maxLive, live.size);
            const image: DecodedImage = {
                source: { name } as unknown as CanvasImageSource,
                width: 400,
                height: 200,
                release: () => live.delete(name),
            };
            return image;
        },
    };
    return {
        calls,
        context,
        dependencies,
        releaseCanvas,
        decoded,
        live,
        maxLive: () => maxLive,
    };
}

const sources = new Map([
    ['a', new Blob(['a'])],
    ['b', new Blob(['b'])],
    ['c', new Blob(['c'])],
]);

describe('renderWallpaper', () => {
    it('draws on an exact-size opaque canvas and encodes a PNG', async () => {
        const h = harness();
        const result = await renderWallpaper({
            plan: plan(op('p', 'a')),
            sources,
            dependencies: h.dependencies,
        });
        expect(result.success).toBe(true);
        expect(h.calls[0]).toEqual(['createCanvas', 1170, 2532]);
        expect(h.calls[1]).toEqual(['fillRect', 0, 0, 1170, 2532]);
        expect(h.context.fillStyle).toBe('#ffffff');
        expect(h.releaseCanvas).toHaveBeenCalledOnce();
        expect(h.live.size).toBe(0);
    });

    it('rotates around the center and maps the crop to source pixels', async () => {
        const h = harness();
        await renderWallpaper({
            plan: plan(
                op('p', 'a', {
                    rotation: 1,
                    crop: { x: 0.25, y: 0.5, width: 0.5, height: 0.5 },
                }),
            ),
            sources,
            dependencies: h.dependencies,
        });
        const drawing = h.calls.filter(([name]) =>
            ['translate', 'rotate', 'drawImage'].includes(name as string),
        );
        expect(drawing).toEqual([
            ['translate', 100, 200],
            ['rotate', 1],
            [
                'drawImage',
                { name: 'a' },
                100, // 0.25 × 400
                100, // 0.5 × 200
                200,
                100,
                -25,
                -12.5,
                50,
                25,
            ],
        ]);
    });

    it('draws in layer order and decodes a reused photo only once', async () => {
        const h = harness();
        await renderWallpaper({
            plan: plan(
                op('1', 'a', { isLastUseOfAsset: false }),
                op('2', 'b'),
                op('3', 'a'),
            ),
            sources,
            dependencies: h.dependencies,
        });
        const drawn = h.calls
            .filter(([name]) => name === 'drawImage')
            .map((call) => (call[1] as { name: string }).name);
        expect(drawn).toEqual(['a', 'b', 'a']);
        expect(h.decoded).toEqual(['a', 'b']);
    });

    it('keeps at most two decoded images alive', async () => {
        const h = harness();
        await renderWallpaper({
            plan: plan(
                op('1', 'a', { isLastUseOfAsset: false }),
                op('2', 'b', { isLastUseOfAsset: false }),
                op('3', 'c', { isLastUseOfAsset: false }),
                op('4', 'a'),
                op('5', 'b'),
                op('6', 'c'),
            ),
            sources,
            dependencies: h.dependencies,
        });
        expect(h.maxLive()).toBeLessThanOrEqual(2);
        expect(h.live.size).toBe(0);
    });

    it('reports progress, then encoding', async () => {
        const h = harness();
        const progress = vi.fn();
        await renderWallpaper({
            plan: plan(op('1', 'a'), op('2', 'b')),
            sources,
            dependencies: h.dependencies,
            onProgress: progress,
        });
        expect(progress.mock.calls.map(([p]) => p)).toEqual([
            { phase: 'drawing', completed: 0, total: 2 },
            { phase: 'drawing', completed: 1, total: 2 },
            { phase: 'drawing', completed: 2, total: 2 },
            { phase: 'encoding' },
        ]);
    });

    it('returns which photo could not be decoded and releases everything', async () => {
        const h = harness({ failDecode: 'b' });
        const result = await renderWallpaper({
            plan: plan(
                op('1', 'a', { isLastUseOfAsset: false }),
                op('2', 'b'),
                op('3', 'a'),
            ),
            sources,
            dependencies: h.dependencies,
        });
        expect(result).toEqual({
            success: false,
            reason: 'photo-unreadable',
            assetId: 'b',
        });
        expect(h.live.size).toBe(0);
        expect(h.releaseCanvas).toHaveBeenCalledOnce();
    });

    it('fails cleanly when no canvas can be created', async () => {
        const h = harness({ noCanvas: true });
        const result = await renderWallpaper({
            plan: plan(op('1', 'a')),
            sources,
            dependencies: h.dependencies,
        });
        expect(result).toEqual({
            success: false,
            reason: 'canvas-unavailable',
        });
        expect(h.decoded).toEqual([]);
    });

    it('stops when cancelled and releases everything', async () => {
        const h = harness();
        const controller = new AbortController();
        const result = await renderWallpaper({
            plan: plan(op('1', 'a'), op('2', 'b')),
            sources,
            dependencies: h.dependencies,
            signal: controller.signal,
            onProgress: (p) => {
                if (p.phase === 'drawing' && p.completed === 1) {
                    controller.abort();
                }
            },
        });
        expect(result).toEqual({ success: false, reason: 'cancelled' });
        expect(h.decoded).toEqual(['a']);
        expect(h.live.size).toBe(0);
        expect(h.releaseCanvas).toHaveBeenCalledOnce();
    });

    it('reports an encoding failure', async () => {
        const h = harness();
        const dependencies: RenderDependencies = {
            ...h.dependencies,
            createCanvas: (w, hgt) => {
                const canvas = h.dependencies.createCanvas(w, hgt);
                return canvas && { ...canvas, toBlob: async () => null };
            },
        };
        const result = await renderWallpaper({
            plan: plan(op('1', 'a')),
            sources,
            dependencies,
        });
        expect(result).toEqual({ success: false, reason: 'encoding-failed' });
    });
});
