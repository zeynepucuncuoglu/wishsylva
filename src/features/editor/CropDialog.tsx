import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Button from '../../components/ui/Button';
import { buttonClassName } from '../../components/ui/buttonStyles';
import PixelDialog from '../../components/ui/PixelDialog';
import PixelLoader from '../../components/ui/PixelLoader';
import type { PhotoAsset } from '../../core/images/types';
import {
    FULL_CROP,
    MAX_CROP_ZOOM,
    cropSettingsOf,
    makeCrop,
    type CropSettings,
} from '../../core/placements/crop';
import { aspectRatioOf } from '../../core/placements/geometry';
import type { CropRect } from '../../core/placements/types';

interface CropDialogProps {
    readonly asset: PhotoAsset;
    /** URL of the decoded working copy; null while it is still loading. */
    readonly imageSrc: string | null;
    readonly crop: CropRect;
    readonly onApply: (crop: CropRect) => void;
    readonly onCancel: () => void;
}

/** Largest preview edge, CSS pixels. */
const PREVIEW_MAX_EDGE = 300;
/** Keyboard nudge, as a fraction of the crop size. */
const KEY_STEP = 0.05;

const RATIO_PRESETS: ReadonlyArray<{
    readonly label: string;
    /** Null: the photo's own aspect ratio. */
    readonly ratio: number | null;
}> = [
    { label: 'Original', ratio: null },
    { label: 'Square', ratio: 1 },
    { label: '4:5', ratio: 4 / 5 },
    { label: '3:4', ratio: 3 / 4 },
    { label: '9:16', ratio: 9 / 16 },
    { label: '16:9', ratio: 16 / 9 },
];

/**
 * Crops one placement: choose an aspect ratio, zoom, and drag the frame
 * (or use the arrow keys) to choose the visible part. The photo itself is
 * never modified; the crop is stored on the placement.
 */
export default function CropDialog(props: CropDialogProps) {
    const imageAspect = aspectRatioOf(props.asset);
    const [settings, setSettings] = useState<CropSettings>(() =>
        cropSettingsOf(imageAspect, props.crop),
    );
    const dragRef = useRef<{
        pointerId: number;
        startX: number;
        startY: number;
        centerX: number;
        centerY: number;
    } | null>(null);

    const crop = makeCrop(imageAspect, settings);

    const previewWidth =
        imageAspect >= 1 ? PREVIEW_MAX_EDGE : PREVIEW_MAX_EDGE * imageAspect;
    const previewHeight =
        imageAspect >= 1 ? PREVIEW_MAX_EDGE / imageAspect : PREVIEW_MAX_EDGE;

    /** Stores the clamped center, so dragging back responds immediately. */
    const update = (next: CropSettings) => {
        const rect = makeCrop(imageAspect, next);
        setSettings({
            ...next,
            centerX: rect.x + rect.width / 2,
            centerY: rect.y + rect.height / 2,
        });
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            centerX: settings.centerX,
            centerY: settings.centerY,
        };
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        if (drag === null || drag.pointerId !== event.pointerId) {
            return;
        }
        update({
            ...settings,
            centerX:
                drag.centerX + (event.clientX - drag.startX) / previewWidth,
            centerY:
                drag.centerY + (event.clientY - drag.startY) / previewHeight,
        });
    };

    const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
        if (dragRef.current?.pointerId === event.pointerId) {
            dragRef.current = null;
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const moves: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
        };
        const move = moves[event.key];
        if (move === undefined) {
            return;
        }
        event.preventDefault();
        update({
            ...settings,
            centerX: settings.centerX + move[0] * KEY_STEP * crop.width,
            centerY: settings.centerY + move[1] * KEY_STEP * crop.height,
        });
    };

    return (
        <PixelDialog title="Crop photo" onClose={props.onCancel}>
            <div
                className="mb-4 flex flex-wrap gap-1.5"
                role="group"
                aria-label="Aspect ratio"
            >
                {RATIO_PRESETS.map((preset) => {
                    const ratio = preset.ratio ?? imageAspect;
                    const pressed =
                        Math.abs(settings.aspectRatio - ratio) < 1e-6;
                    return (
                        <button
                            key={preset.label}
                            type="button"
                            className={buttonClassName(
                                pressed ? 'primary' : 'secondary',
                                'sm',
                            )}
                            aria-pressed={pressed}
                            onClick={() =>
                                update({ ...settings, aspectRatio: ratio })
                            }
                        >
                            {preset.label}
                        </button>
                    );
                })}
            </div>

            <div
                className="relative mx-auto touch-none overflow-hidden bg-midnight select-none"
                style={{ width: previewWidth, height: previewHeight }}
            >
                {props.imageSrc === null ? (
                    <div
                        role="status"
                        className="grid h-full place-items-center p-3"
                    >
                        <PixelLoader
                            label="Loading photo…"
                            className="w-full max-w-48 text-sm text-mist"
                        />
                    </div>
                ) : (
                    <img
                        src={props.imageSrc}
                        alt=""
                        draggable={false}
                        className="pointer-events-none absolute inset-0 h-full w-full"
                    />
                )}
                <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Crop position (drag, or use the arrow keys)"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(crop.x * 100)}
                    aria-valuetext={`${Math.round(crop.x * 100)}% from left, ${Math.round(crop.y * 100)}% from top`}
                    className="absolute cursor-move border-2 border-starlight"
                    style={{
                        left: crop.x * previewWidth,
                        top: crop.y * previewHeight,
                        width: crop.width * previewWidth,
                        height: crop.height * previewHeight,
                        // Darkens everything outside the crop.
                        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
                    }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    onKeyDown={handleKeyDown}
                />
            </div>

            <label className="mt-4 flex items-center gap-3">
                Zoom
                <input
                    type="range"
                    min={1}
                    max={MAX_CROP_ZOOM}
                    step={0.01}
                    value={settings.zoom}
                    onChange={(event) =>
                        update({
                            ...settings,
                            zoom: Number(event.target.value),
                        })
                    }
                    className="min-h-11 flex-1 accent-moss"
                />
            </label>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
                <Button
                    onClick={() =>
                        update(cropSettingsOf(imageAspect, FULL_CROP))
                    }
                >
                    Reset
                </Button>
                <Button onClick={props.onCancel}>Cancel</Button>
                <Button variant="primary" onClick={() => props.onApply(crop)}>
                    Apply
                </Button>
            </div>
        </PixelDialog>
    );
}
