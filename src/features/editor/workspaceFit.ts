import type { DeviceGeometry } from '../../core/coordinates/deviceSpace';
import type { Rect, Size } from '../../core/coordinates/types';
import { fitView, type ViewTransform } from '../../core/coordinates/view';
import { minimumScatterBounds } from '../../core/placements/scatter';

/** Space kept around the content when fitting, CSS pixels. */
const MIN_FIT_PADDING_PX = 16;
const MAX_FIT_PADDING_PX = 56;
const FIT_PADDING_RATIO = 0.05;
/**
 * Bands kept free of content when fitting, CSS pixels: the floating save
 * status at the top and the zoom controls (plus a gap) at the bottom.
 */
const FIT_RESERVE_TOP_PX = 44;
const FIT_RESERVE_BOTTOM_PX = 84;
/**
 * Narrow portrait screens: fitting all photos beside the phone leaves it
 * small with empty space above and below. Zoom in up to this factor
 * (never past fitting the phone itself) so the phone is larger and the
 * side photos peek in from the edges, a pan away.
 */
const PORTRAIT_PEEK_ZOOM = 1.35;
const PORTRAIT_MAX_WIDTH_PX = 640;
/**
 * From this workspace width (Tailwind `lg`) the tool rail floats over the
 * left edge. New photos keep clear of it, on both sides so the phone
 * stays centered.
 */
const RAIL_MIN_WORKSPACE_PX = 1024;
const RAIL_CLEARANCE_PX = 104;

function fitPadding(size: Size): number {
    return Math.round(
        Math.min(
            MAX_FIT_PADDING_PX,
            Math.max(
                MIN_FIT_PADDING_PX,
                Math.min(size.width, size.height) * FIT_PADDING_RATIO,
            ),
        ),
    );
}

/** Top and bottom reserves; on very short viewports they keep half the height. */
function fitReserves(size: Size): { top: number; bottom: number } {
    const total = FIT_RESERVE_TOP_PX + FIT_RESERVE_BOTTOM_PX;
    const reserve = Math.min(total, size.height / 2);
    const top = (reserve * FIT_RESERVE_TOP_PX) / total;
    return { top, bottom: reserve - top };
}

/**
 * View that shows `content` (device units) in the workspace, with the
 * device centered: content is fitted as if it extended equally on both
 * sides of the device.
 */
export function fitWorkspace(
    geometry: DeviceGeometry,
    content: Rect,
    size: Size,
): ViewTransform {
    const { frame } = geometry;
    const padding = fitPadding(size);
    const { top, bottom } = fitReserves(size);
    const area = { width: size.width, height: size.height - top - bottom };
    let view = fitView(centeredOn(content, frame), area, padding);

    if (size.width < PORTRAIT_MAX_WIDTH_PX && size.height > size.width) {
        const phoneScale = fitView(frame, area, padding).scale;
        const scale = Math.min(view.scale * PORTRAIT_PEEK_ZOOM, phoneScale);
        if (scale > view.scale) {
            view = {
                scale,
                x: area.width / 2 - (frame.x + frame.width / 2) * scale,
                y: area.height / 2 - (frame.y + frame.height / 2) * scale,
            };
        }
    }
    return { ...view, y: view.y + top };
}

/**
 * Workspace visible around the device, in device units, minus the
 * padding, reserves and tool rail, in the view fitted to the device with
 * the narrowest photo bands beside it. On wide screens that is the view
 * of the device alone; on narrow portrait screens it is the zoomed-out
 * peek view, which shows room above and below the device too. New photos
 * spread across it, so fitting them afterwards keeps the phone as large
 * as in that view. Undefined when the workspace has no usable size yet.
 */
export function scatterArea(
    geometry: DeviceGeometry,
    size: Size,
): Rect | undefined {
    if (!(size.width > 0 && size.height > 0)) {
        return undefined;
    }
    const view = fitWorkspace(
        geometry,
        minimumScatterBounds(geometry.frame),
        size,
    );
    const padding = fitPadding(size);
    const { top, bottom } = fitReserves(size);
    const inset = size.width >= RAIL_MIN_WORKSPACE_PX ? RAIL_CLEARANCE_PX : 0;
    const left = inset + padding;
    const right = size.width - inset - padding;
    const upper = top + padding;
    const lower = size.height - bottom - padding;
    if (right <= left || lower <= upper) {
        return undefined;
    }
    return {
        x: (left - view.x) / view.scale,
        y: (upper - view.y) / view.scale,
        width: (right - left) / view.scale,
        height: (lower - upper) / view.scale,
    };
}

/** `content` grown to extend equally on both sides of the frame's center. */
function centeredOn(content: Rect, frame: Rect): Rect {
    const centerX = frame.x + frame.width / 2;
    const centerY = frame.y + frame.height / 2;
    const halfWidth = Math.max(
        centerX - content.x,
        content.x + content.width - centerX,
    );
    const halfHeight = Math.max(
        centerY - content.y,
        content.y + content.height - centerY,
    );
    return {
        x: centerX - halfWidth,
        y: centerY - halfHeight,
        width: 2 * halfWidth,
        height: 2 * halfHeight,
    };
}
