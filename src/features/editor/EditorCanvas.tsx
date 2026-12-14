import Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Layer, Stage, Transformer } from 'react-konva';
import type { DeviceGeometry } from '../../core/coordinates/deviceSpace';
import {
    panBy,
    zoomAt,
    type Point,
    type ViewTransform,
    type ZoomLimits,
} from '../../core/coordinates/view';
import type { PhotoAsset } from '../../core/images/types';
import {
    placementAspectRatio,
    placementBounds,
    unionRects,
} from '../../core/placements/geometry';
import type { Placement, PlacementChanges } from '../../core/placements/types';
import Icon, { type IconName } from '../../components/ui/Icon';
import { useElementSize } from '../../hooks/useElementSize';
import DeviceFrameShape, { ScreenOutline } from './DeviceFrameShape';
import PlacementNode from './PlacementNode';
import type { WorkingCopyImageCache } from './WorkingCopyImageCache';
import { fitWorkspace } from './workspaceFit';

// Let a second finger start a pinch while the first one is dragging.
Konva.hitOnDragEnabled = true;

const MIN_ZOOM_RATIO = 0.2;
const MAX_ZOOM_RATIO = 10;
const BUTTON_ZOOM_STEP = 1.25;
/** Selection handles: starlight squares with a midnight outline. */
const HANDLE_COLOR = '#e7d99a';
const HANDLE_OUTLINE = '#061b28';
/** Smallest on-screen photo size the transformer allows, CSS pixels. */
const MIN_TRANSFORM_PX = 16;

interface EditorCanvasProps {
    readonly deviceName: string;
    readonly geometry: DeviceGeometry;
    readonly placements: readonly Placement[];
    readonly assetsById: ReadonlyMap<string, PhotoAsset>;
    readonly images: WorkingCopyImageCache;
    readonly selectedId: string | null;
    readonly onSelect: (id: string | null) => void;
    readonly onChange: (id: string, changes: PlacementChanges) => void;
    /** Changing this re-fits the view to all content. */
    readonly fitVersion: number;
}

interface ViewState {
    /** Viewport size and fit requests the view was last fitted for. */
    readonly key: string;
    readonly view: ViewTransform;
    /** Scale of the fitted view; zoom limits are relative to it. */
    readonly fitScale: number;
}

function zoomLimits(fitScale: number): ZoomLimits {
    return {
        minScale: fitScale * MIN_ZOOM_RATIO,
        maxScale: fitScale * MAX_ZOOM_RATIO,
    };
}

/**
 * Interactive editor workspace.
 *
 * Konva nodes are positioned in DEVICE units; the Stage's scale and
 * position are the view transform (zoom/pan), so the layout never depends
 * on the viewport. The view re-fits to all content when the viewport size
 * changes, when photos are auto-placed, or when the user asks for it.
 *
 * Gestures: drag a photo to move it; drag empty space to pan;
 * ctrl/⌘ + wheel or trackpad pinch to zoom; wheel to pan; two-finger pinch
 * on touch screens to zoom and pan.
 */
export default function EditorCanvas(props: EditorCanvasProps) {
    const { geometry, placements, assetsById, images, selectedId } = props;
    const [containerRef, size] = useElementSize<HTMLDivElement>();
    const [fitRequest, setFitRequest] = useState(0);
    const [viewState, setViewState] = useState<ViewState | null>(null);

    const transformerRef = useRef<Konva.Transformer>(null);
    const nodesRef = useRef(new Map<string, Konva.Shape>());
    const pinchRef = useRef<{ distance: number; center: Point } | null>(null);

    const isCoarsePointer = useMemo(
        () => window.matchMedia('(pointer: coarse)').matches,
        [],
    );

    const aspectOf = useCallback(
        (placement: Placement): number | null => {
            const asset = assetsById.get(placement.assetId);
            return asset === undefined
                ? null
                : placementAspectRatio(asset, placement);
        },
        [assetsById],
    );

    // Fit the view when the viewport or a fit request changes. Adjusting
    // state during render (instead of in an effect) avoids a frame drawn
    // with a stale view.
    const hasArea = size !== null && size.width > 0 && size.height > 0;
    const fitKey = hasArea
        ? `${size.width}x${size.height}:${props.fitVersion}:${fitRequest}`
        : null;
    let current = viewState;
    if (hasArea && fitKey !== null && current?.key !== fitKey) {
        const view = fitWorkspace(
            geometry,
            contentBounds(geometry, placements, aspectOf),
            size,
        );
        current = { key: fitKey, view, fitScale: view.scale };
        setViewState(current);
    }

    const updateView = useCallback(
        (
            update: (view: ViewTransform, limits: ZoomLimits) => ViewTransform,
        ) => {
            setViewState((state) =>
                state === null
                    ? state
                    : {
                          ...state,
                          view: update(state.view, zoomLimits(state.fitScale)),
                      },
            );
        },
        [],
    );

    const registerNode = useCallback((id: string, node: Konva.Shape | null) => {
        if (node === null) {
            nodesRef.current.delete(id);
        } else {
            nodesRef.current.set(id, node);
        }
    }, []);

    // Attach the transformer to the selected node. Runs after every render
    // because the node instance changes when a placeholder becomes an image.
    useEffect(() => {
        const transformer = transformerRef.current;
        if (transformer === null) {
            return;
        }
        const node =
            selectedId === null ? undefined : nodesRef.current.get(selectedId);
        transformer.nodes(node === undefined ? [] : [node]);
        transformer.getLayer()?.batchDraw();
    });

    const isStageEvent = (event: KonvaEventObject<Event>) =>
        event.target === event.target.getStage();

    const handlePointerDown = (event: KonvaEventObject<Event>) => {
        if (isStageEvent(event)) {
            props.onSelect(null);
        }
    };

    const handleStageDrag = (event: KonvaEventObject<DragEvent>) => {
        if (!isStageEvent(event)) {
            return;
        }
        const stage = event.target;
        updateView((view) => ({ ...view, x: stage.x(), y: stage.y() }));
    };

    const handleWheel = (event: KonvaEventObject<WheelEvent>) => {
        event.evt.preventDefault();
        const stage = event.target.getStage();
        const pointer = stage?.getPointerPosition();
        if (pointer == null) {
            return;
        }
        const { deltaX, deltaY, ctrlKey, metaKey } = event.evt;
        if (ctrlKey || metaKey) {
            // Trackpad pinch arrives as ctrl + wheel.
            const factor = Math.exp(-deltaY * 0.01);
            updateView((view, limits) => zoomAt(view, factor, pointer, limits));
        } else {
            updateView((view) => panBy(view, { x: -deltaX, y: -deltaY }));
        }
    };

    const handleTouchMove = (event: KonvaEventObject<TouchEvent>) => {
        const touches = event.evt.touches;
        if (touches.length !== 2) {
            return;
        }
        event.evt.preventDefault();
        const stage = event.target.getStage();
        if (stage === null) {
            return;
        }
        // A pinch replaces any single-finger drag in progress.
        if (stage.isDragging()) {
            stage.stopDrag();
        }
        for (const node of nodesRef.current.values()) {
            if (node.isDragging()) {
                node.stopDrag();
            }
        }

        const bounds = stage.container().getBoundingClientRect();
        const first = {
            x: touches[0].clientX - bounds.left,
            y: touches[0].clientY - bounds.top,
        };
        const second = {
            x: touches[1].clientX - bounds.left,
            y: touches[1].clientY - bounds.top,
        };
        const center = {
            x: (first.x + second.x) / 2,
            y: (first.y + second.y) / 2,
        };
        const distance = Math.hypot(first.x - second.x, first.y - second.y);

        const previous = pinchRef.current;
        pinchRef.current = { distance, center };
        if (previous === null || previous.distance === 0 || distance === 0) {
            return;
        }
        updateView((view, limits) =>
            panBy(zoomAt(view, distance / previous.distance, center, limits), {
                x: center.x - previous.center.x,
                y: center.y - previous.center.y,
            }),
        );
    };

    const handleTouchEnd = () => {
        pinchRef.current = null;
    };

    const zoomByButton = (factor: number) => {
        if (!hasArea) {
            return;
        }
        const center = { x: size.width / 2, y: size.height / 2 };
        updateView((view, limits) => zoomAt(view, factor, center, limits));
    };

    const view = current?.view;

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 touch-none select-none"
            role="region"
            aria-label={`${props.deviceName} wallpaper workspace`}
        >
            {hasArea && view !== undefined && (
                <Stage
                    width={size.width}
                    height={size.height}
                    x={view.x}
                    y={view.y}
                    scaleX={view.scale}
                    scaleY={view.scale}
                    draggable
                    onDragMove={handleStageDrag}
                    onDragEnd={handleStageDrag}
                    onWheel={handleWheel}
                    onMouseDown={handlePointerDown}
                    onTouchStart={handlePointerDown}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <Layer listening={false}>
                        <DeviceFrameShape geometry={geometry} />
                    </Layer>
                    <Layer>
                        {placements.map((placement) => {
                            const aspectRatio = aspectOf(placement);
                            if (aspectRatio === null) {
                                return null;
                            }
                            return (
                                <PlacementNode
                                    key={placement.id}
                                    placement={placement}
                                    aspectRatio={aspectRatio}
                                    image={images.get(placement.assetId)}
                                    onSelect={props.onSelect}
                                    onChange={props.onChange}
                                    registerNode={registerNode}
                                />
                            );
                        })}
                        <ScreenOutline geometry={geometry} />
                        <Transformer
                            ref={transformerRef}
                            keepRatio
                            flipEnabled={false}
                            enabledAnchors={[
                                'top-left',
                                'top-right',
                                'bottom-left',
                                'bottom-right',
                            ]}
                            rotationSnaps={[0, 90, 180, 270]}
                            rotationSnapTolerance={4}
                            anchorSize={isCoarsePointer ? 20 : 10}
                            rotateAnchorOffset={isCoarsePointer ? 36 : 24}
                            borderStroke={HANDLE_COLOR}
                            borderStrokeWidth={2}
                            anchorStroke={HANDLE_OUTLINE}
                            anchorStrokeWidth={2}
                            anchorFill={HANDLE_COLOR}
                            anchorCornerRadius={0}
                            ignoreStroke
                            boundBoxFunc={(oldBox, newBox) =>
                                Math.abs(newBox.width) < MIN_TRANSFORM_PX ||
                                Math.abs(newBox.height) < MIN_TRANSFORM_PX
                                    ? oldBox
                                    : newBox
                            }
                        />
                    </Layer>
                </Stage>
            )}

            <div
                role="group"
                aria-label="Zoom"
                className="pixel-frame pixel-frame-sm pixel-shadow absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-0.5"
            >
                <ViewButton
                    label="Fit to view"
                    icon="fit"
                    onClick={() => setFitRequest((n) => n + 1)}
                />
                <span
                    aria-hidden="true"
                    className="mx-0.5 h-6 w-0.5 bg-forest"
                />
                <ViewButton
                    label="Zoom out"
                    icon="minus"
                    onClick={() => zoomByButton(1 / BUTTON_ZOOM_STEP)}
                />
                <span className="min-w-14 text-center font-pixel text-sm text-starlight tabular-nums">
                    {current === null
                        ? '100'
                        : Math.round(
                              (current.view.scale / current.fitScale) * 100,
                          )}
                    %<span className="sr-only"> of fitted size</span>
                </span>
                <ViewButton
                    label="Zoom in"
                    icon="plus"
                    onClick={() => zoomByButton(BUTTON_ZOOM_STEP)}
                />
            </div>
        </div>
    );
}

/**
 * The fitted view: all content centered in the area between the top and
 * bottom reserves (a layout choice only; device coordinates are unchanged).
 */
function contentBounds(
    geometry: DeviceGeometry,
    placements: readonly Placement[],
    aspectOf: (placement: Placement) => number | null,
) {
    const rects = [geometry.frame];
    for (const placement of placements) {
        const aspectRatio = aspectOf(placement);
        if (aspectRatio !== null) {
            rects.push(placementBounds(placement, aspectRatio));
        }
    }
    // Never null: the frame is always included.
    return unionRects(rects) ?? geometry.frame;
}

function ViewButton(props: {
    readonly label: string;
    readonly icon: IconName;
    readonly onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={props.label}
            title={props.label}
            onClick={props.onClick}
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-starlight hover:bg-forest"
        >
            <Icon name={props.icon} />
        </button>
    );
}
