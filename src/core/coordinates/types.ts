export interface Size {
    readonly width: number;
    readonly height: number;
}

/** Axis-aligned rectangle; x/y is the top-left corner. */
export interface Rect {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}
