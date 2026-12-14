import type { CSSProperties } from 'react';

/**
 * Sparse firefly pixels: [left %, top %, duration s, delay s, drift x px,
 * drift y px]. Fixed values, so nothing re-randomizes on render.
 */
const FIREFLIES: ReadonlyArray<
    readonly [number, number, number, number, number, number]
> = [
    [8, 62, 7, 0, 14, -18],
    [91, 48, 8, 2.5, -12, -14],
    [22, 82, 6, 4, 10, -12],
    [78, 76, 9, 1, -16, -10],
    [50, 88, 7.5, 5.5, 12, -16],
    [4, 34, 8.5, 3, 16, 12],
    [96, 22, 6.5, 6, -10, 14],
    [35, 70, 9.5, 7.5, -14, -18],
    [66, 64, 7, 3.5, 12, -14],
];

/**
 * Decorative forest artwork behind the page (CSS only; never part of the
 * board or the exported wallpaper). `subdued` darkens it for the editor
 * and shows fewer fireflies.
 */
export default function ForestBackdrop(props: { readonly subdued?: boolean }) {
    const subdued = props.subdued === true;
    const fireflies = subdued ? FIREFLIES.slice(0, 5) : FIREFLIES;
    return (
        <div
            aria-hidden="true"
            className={`forest-backdrop overflow-hidden ${subdued ? 'forest-backdrop-subdued' : ''}`}
        >
            {fireflies.map(([left, top, duration, delay, dx, dy]) => (
                <span
                    key={`${left}-${top}`}
                    className="firefly"
                    style={
                        {
                            left: `${left}%`,
                            top: `${top}%`,
                            '--firefly-duration': `${duration}s`,
                            '--firefly-delay': `${delay}s`,
                            '--firefly-dx': `${dx}px`,
                            '--firefly-dy': `${dy}px`,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
}
