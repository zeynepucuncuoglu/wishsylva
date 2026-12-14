/**
 * WORKSPACE SPACE: CSS pixels of the editor canvas.
 *
 * A ViewTransform maps device space to workspace space:
 *   workspace = device * scale + (x, y)
 * It is the editor's camera (zoom and pan). It is UI state only and is never
 * stored in the wallpaper layout.
 */
import type { Rect, Size } from './types';

export interface Point {
    readonly x: number;
    readonly y: number;
}

export interface ViewTransform {
    /** Workspace pixels per device unit. */
    readonly scale: number;
    /** Workspace position of the device-space origin. */
    readonly x: number;
    readonly y: number;
}

export interface ZoomLimits {
    readonly minScale: number;
    readonly maxScale: number;
}

export function deviceToWorkspace(point: Point, view: ViewTransform): Point {
    return {
        x: point.x * view.scale + view.x,
        y: point.y * view.scale + view.y,
    };
}

export function workspaceToDevice(point: Point, view: ViewTransform): Point {
    return {
        x: (point.x - view.x) / view.scale,
        y: (point.y - view.y) / view.scale,
    };
}

/**
 * The view that shows `bounds` (device units) as large as possible,
 * centered, with `padding` workspace pixels on every side.
 */
export function fitView(
    bounds: Rect,
    viewport: Size,
    padding: number,
): ViewTransform {
    if (!(bounds.width > 0 && bounds.height > 0)) {
        throw new RangeError('Bounds must have a positive size');
    }
    if (!(viewport.width > 0 && viewport.height > 0)) {
        throw new RangeError('Viewport must have a positive size');
    }

    // On a tiny viewport, drop the padding rather than produce a negative size.
    const usableWidth = Math.max(
        viewport.width - 2 * padding,
        viewport.width / 2,
    );
    const usableHeight = Math.max(
        viewport.height - 2 * padding,
        viewport.height / 2,
    );
    const scale = Math.min(
        usableWidth / bounds.width,
        usableHeight / bounds.height,
    );

    return {
        scale,
        x: viewport.width / 2 - (bounds.x + bounds.width / 2) * scale,
        y: viewport.height / 2 - (bounds.y + bounds.height / 2) * scale,
    };
}

/**
 * Zooms by `factor` keeping the device point under `anchor` (workspace
 * pixels) fixed on screen. The resulting scale is clamped to `limits`.
 */
export function zoomAt(
    view: ViewTransform,
    factor: number,
    anchor: Point,
    limits: ZoomLimits,
): ViewTransform {
    if (!(factor > 0) || !Number.isFinite(factor)) {
        throw new RangeError('Zoom factor must be a positive finite number');
    }
    const scale = Math.min(
        limits.maxScale,
        Math.max(limits.minScale, view.scale * factor),
    );
    const anchored = workspaceToDevice(anchor, view);
    return {
        scale,
        x: anchor.x - anchored.x * scale,
        y: anchor.y - anchored.y * scale,
    };
}

export function panBy(view: ViewTransform, delta: Point): ViewTransform {
    return { scale: view.scale, x: view.x + delta.x, y: view.y + delta.y };
}
