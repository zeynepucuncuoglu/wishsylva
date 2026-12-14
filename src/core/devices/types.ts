export interface Resolution {
    readonly width: number;
    readonly height: number;
}

export interface NormalizedRect {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

/**
 * Approximate shape on the screen's top edge (or below the screen, for
 * a Home button), drawn by the editor as a visual aid only. Manufacturers
 * do not publish these shapes; they are never exported.
 */
export type DeviceCutout =
    'none' | 'notch' | 'dynamic-island' | 'punch-hole' | 'home-button';

/**
 * Vector description of the device body, drawn by the editor as a visual
 * aid only (never exported).
 *
 * The frame's aspect ratio is not stored: it is derived so that the screen
 * rectangle has exactly the aspect ratio of `resolution`
 * (see getFrameAspectRatio).
 */
export interface DeviceFrame {
    /** Screen rectangle, normalized relative to the device body. */
    readonly screenRect: NormalizedRect;

    /** Screen corner radius as a fraction of the screen width. */
    readonly screenCornerRadius: number;

    /**
     * Body corner radius as a fraction of the screen width. Defaults to
     * the screen radius plus the side bezel.
     */
    readonly bodyCornerRadius?: number;

    /** Editor-only decoration; defaults to none. */
    readonly cutout?: DeviceCutout;
}

export type DeviceBrand =
    'apple' | 'samsung' | 'google' | 'xiaomi' | 'oneplus' | 'custom';

export interface DeviceProfile {
    /** Stable identifier, stored in projects. Never derived from the name. */
    readonly id: string;
    readonly displayName: string;
    readonly brand: DeviceBrand;
    /** Portrait screen size in physical pixels: the exported wallpaper. */
    readonly resolution: Resolution;
    readonly frame: DeviceFrame;
    /** Optional visual guide normalized relative to the screen. */
    readonly safeArea?: NormalizedRect;
    /**
     * Official manufacturer page the resolution was verified against;
     * null for custom sizes.
     */
    readonly source: string | null;
}
