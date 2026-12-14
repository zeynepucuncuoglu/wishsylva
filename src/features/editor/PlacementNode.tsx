import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useCallback } from 'react';
import { Image as KonvaImage, Rect } from 'react-konva';
import { placementHeight } from '../../core/placements/geometry';
import type { Placement, PlacementChanges } from '../../core/placements/types';

interface PlacementNodeProps {
    readonly placement: Placement;
    readonly aspectRatio: number;
    /** Decoded working copy; a placeholder is drawn until it loads. */
    readonly image: HTMLImageElement | undefined;
    readonly onSelect: (id: string) => void;
    readonly onChange: (id: string, changes: PlacementChanges) => void;
    readonly registerNode: (id: string, node: Konva.Shape | null) => void;
}

/**
 * One placement, drawn in device units (the stage applies the view
 * transform). The node origin is the photo center (offset = half size), so
 * Konva's x/y/rotation map directly to the placement's center/rotation.
 */
export default function PlacementNode(props: PlacementNodeProps) {
    const { placement, aspectRatio, onSelect, onChange, registerNode } = props;
    const { id } = placement;
    const width = placement.width;
    const height = placementHeight(width, aspectRatio);

    const ref = useCallback(
        (node: Konva.Shape | null) => registerNode(id, node),
        [id, registerNode],
    );

    const select = () => onSelect(id);

    const handleDragEnd = (event: KonvaEventObject<DragEvent>) => {
        onChange(id, { centerX: event.target.x(), centerY: event.target.y() });
    };

    // The Transformer changes scale; fold it back into width so the model
    // stays scale-free (aspect ratio is fixed by keepRatio).
    const handleTransformEnd = (event: KonvaEventObject<Event>) => {
        const node = event.target;
        const scale = node.scaleX();
        node.scaleX(1);
        node.scaleY(1);
        onChange(id, {
            centerX: node.x(),
            centerY: node.y(),
            width: node.width() * scale,
            rotation: node.rotation(),
        });
    };

    const shared = {
        x: placement.centerX,
        y: placement.centerY,
        width,
        height,
        offsetX: width / 2,
        offsetY: height / 2,
        rotation: placement.rotation,
        draggable: true,
        onMouseDown: select,
        onTouchStart: select,
        onDragStart: select,
        onDragEnd: handleDragEnd,
        onTransformEnd: handleTransformEnd,
    };

    const image = props.image;
    if (image !== undefined) {
        // Crop is normalized; Konva wants working-copy pixels.
        const { crop } = placement;
        const cropPixels = {
            x: crop.x * image.naturalWidth,
            y: crop.y * image.naturalHeight,
            width: crop.width * image.naturalWidth,
            height: crop.height * image.naturalHeight,
        };
        return (
            <KonvaImage ref={ref} image={image} crop={cropPixels} {...shared} />
        );
    }
    return (
        <Rect
            ref={ref}
            {...shared}
            fill="#0d333c"
            stroke="#5e8a6e"
            strokeWidth={1}
            strokeScaleEnabled={false}
        />
    );
}
