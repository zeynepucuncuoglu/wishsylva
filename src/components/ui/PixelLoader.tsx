import type { CSSProperties } from 'react';
import Icon from './Icon';

/** Most cells in the bar; fewer when there are fewer items to count. */
const MAX_SEGMENTS = 10;
/** Waits shorter than this never show the loader, so nothing flashes. */
const DEFAULT_REVEAL_DELAY_MS = 300;
/** Length of the reveal fade (`.loader-reveal` in index.css). */
const REVEAL_FADE_MS = 160;

export interface LoaderProgress {
    readonly completed: number;
    readonly total: number;
}

interface PixelLoaderProps {
    /**
     * Visible label. Place the loader in a live region (role="status") so
     * screen readers hear it; the bar itself is decorative.
     */
    readonly label: string;
    /** Measured progress; omit it for an indeterminate indicator. */
    readonly progress?: LoaderProgress;
    readonly centered?: boolean;
    /**
     * Wait before the reveal fade starts. Negative values start part-way
     * through it, so a loader replacing another continues its fade.
     */
    readonly revealDelayMs?: number;
    readonly className?: string;
}

/**
 * Pixel loading indicator: cream-gold sparkles around the label and a
 * segmented moss bar. With `progress`, finished items light up their cells
 * and the current cell blinks; without it, a short run of lit cells
 * travels along the bar. Opacity-only stepped animations, static when the
 * user prefers reduced motion (see index.css).
 */
export default function PixelLoader(props: PixelLoaderProps) {
    const { progress, centered = false } = props;
    const segments =
        progress === undefined
            ? MAX_SEGMENTS
            : Math.min(MAX_SEGMENTS, Math.max(1, progress.total));
    const filled =
        progress === undefined || progress.total <= 0
            ? 0
            : Math.floor(
                  (Math.min(progress.completed, progress.total) /
                      progress.total) *
                      segments,
              );

    const revealDelayMs = props.revealDelayMs ?? DEFAULT_REVEAL_DELAY_MS;
    const revealing = revealDelayMs > -REVEAL_FADE_MS;

    return (
        <div
            // No reveal animation once fully revealed: a starting
            // animation paints its first frame transparent, which would
            // blink.
            className={`${revealing ? 'loader-reveal' : ''} space-y-2 ${props.className ?? ''}`}
            style={
                revealing
                    ? ({
                          '--reveal-delay': `${revealDelayMs}ms`,
                      } as CSSProperties)
                    : undefined
            }
        >
            <p
                className={`flex items-center gap-2 ${centered ? 'justify-center text-center' : ''}`}
            >
                <Icon
                    name="sparkle"
                    scale={centered ? 2 : 1}
                    className="loader-twinkle shrink-0 text-glow"
                />
                <span>{props.label}</span>
                {centered && (
                    <Icon
                        name="sparkle"
                        scale={2}
                        className="loader-twinkle loader-twinkle-late shrink-0 text-glow"
                    />
                )}
            </p>
            <div
                aria-hidden="true"
                className="flex gap-1 border-2 border-pine bg-midnight p-1"
            >
                {Array.from({ length: segments }, (_, index) => (
                    <span
                        key={index}
                        className={`h-2.5 flex-1 ${cellClass(index, filled, progress)}`}
                        style={
                            progress === undefined
                                ? ({ '--cell': index } as CSSProperties)
                                : undefined
                        }
                    />
                ))}
            </div>
        </div>
    );
}

function cellClass(
    index: number,
    filled: number,
    progress: LoaderProgress | undefined,
): string {
    if (progress === undefined) {
        return 'loader-chase bg-moss-bright';
    }
    if (index < filled) {
        return 'bg-moss-bright';
    }
    if (index === filled && progress.completed < progress.total) {
        return 'loader-current bg-moss';
    }
    return 'bg-forest';
}
