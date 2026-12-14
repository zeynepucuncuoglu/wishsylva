import { Circle, Group, Rect } from 'react-konva';
import type { DeviceGeometry } from '../../core/coordinates/deviceSpace';
import {
    bodyDecorations,
    screenDecorations,
    type Decoration,
} from '../../core/devices/decorations';
import { WALLPAPER_BACKGROUND } from '../../core/export/planExport';

interface DeviceFrameShapeProps {
    readonly geometry: DeviceGeometry;
}

/** Dark device body with a starlight rim (editor chrome, never exported). */
const FRAME_COLOR = '#0a2430';
const FRAME_RIM = '#e7d99a';
/** Same as the exported background, so the editor matches the export. */
const SCREEN_COLOR = WALLPAPER_BACKGROUND;
const OUTLINE_DARK = '#061b28';
const OUTLINE_LIGHT = '#e7d99a';

/**
 * The device body and empty screen, in device units. A visual editing aid
 * only: it is not part of the board data and never exported (the export
 * renders the board's placements onto its own canvas).
 */
export default function DeviceFrameShape(props: DeviceFrameShapeProps) {
    const { frame, screen, frameCornerRadius, screenCornerRadius, cutout } =
        props.geometry;

    return (
        <Group listening={false}>
            <Rect
                x={frame.x}
                y={frame.y}
                width={frame.width}
                height={frame.height}
                cornerRadius={frameCornerRadius}
                fill={FRAME_COLOR}
                stroke={FRAME_RIM}
                strokeWidth={3}
                strokeScaleEnabled={false}
            />
            <Rect
                x={screen.x}
                y={screen.y}
                width={screen.width}
                height={screen.height}
                cornerRadius={screenCornerRadius}
                fill={SCREEN_COLOR}
            />
            {bodyDecorations(cutout, props.geometry).map((shape, index) => (
                <DecorationShape key={index} shape={shape} />
            ))}
        </Group>
    );
}

/**
 * Outline of the exportable screen area, drawn above the photos so the user
 * can see what ends up in the wallpaper, plus the approximate notch, Dynamic
 * Island or camera hole the phone draws over it. Editor-only: the export
 * never includes these.
 */
export function ScreenOutline(props: DeviceFrameShapeProps) {
    const { screen, screenCornerRadius, cutout } = props.geometry;
    const shape = {
        listening: false,
        x: screen.x,
        y: screen.y,
        width: screen.width,
        height: screen.height,
        cornerRadius: screenCornerRadius,
        strokeScaleEnabled: false,
    } as const;
    // A dark line under a dashed starlight line stays visible on the white
    // screen and on photos alike.
    return (
        <Group listening={false}>
            <Rect
                {...shape}
                stroke={OUTLINE_DARK}
                strokeWidth={3}
                opacity={0.6}
            />
            <Rect
                {...shape}
                stroke={OUTLINE_LIGHT}
                strokeWidth={1.5}
                dash={[6, 4]}
            />
            {screenDecorations(cutout, props.geometry).map((decoration, i) => (
                <DecorationShape key={i} shape={decoration} />
            ))}
        </Group>
    );
}

function DecorationShape(props: { readonly shape: Decoration }) {
    const { shape } = props;
    if (shape.kind === 'circle') {
        return shape.outline ? (
            <Circle
                listening={false}
                x={shape.x}
                y={shape.y}
                radius={shape.radius}
                stroke={FRAME_RIM}
                strokeWidth={1.5}
                strokeScaleEnabled={false}
                opacity={0.7}
            />
        ) : (
            <Circle
                listening={false}
                x={shape.x}
                y={shape.y}
                radius={shape.radius}
                fill={FRAME_COLOR}
            />
        );
    }
    return (
        <Rect
            listening={false}
            x={shape.x}
            y={shape.y}
            width={shape.width}
            height={shape.height}
            cornerRadius={[...shape.cornerRadius]}
            fill={FRAME_COLOR}
        />
    );
}
