import { useEffect, useState } from 'react';
import PixelLoader from './PixelLoader';

/**
 * A loading period shorter than this never shows the screen. Counted from
 * navigation for the first period, so it includes loading the page.
 */
const REVEAL_MS = 400;
/** A screen mounted this soon after another continues its period. */
const CONTINUE_WITHIN_MS = 100;

// Consecutive loading screens (the HTML shell in index.html, then project
// restore, then the editor chunk) form one period. The reveal delay counts
// from the period's start, so the screen never blinks out between them.
// The first period starts at navigation, when the shell appears; the
// shell is on screen until the first loading screen replaces it.
let periodStart = 0;
let shellOnScreen = true;
let mountedScreens = 0;
let lastHiddenAt = -Infinity;

function startOrContinuePeriod(): number {
    const now = performance.now();
    // Runs during render, so a screen being replaced is still mounted.
    const continues =
        shellOnScreen ||
        mountedScreens > 0 ||
        now - lastHiddenAt <= CONTINUE_WITHIN_MS;
    if (!continues) {
        periodStart = now;
    }
    // Negative once the period is past its reveal: the fade continues.
    return REVEAL_MS - (now - periodStart);
}

/**
 * Full-screen loading state, centered in the viewport on every screen
 * size. Keep its markup in sync with the static shell in index.html.
 */
export default function LoadingScreen(props: { readonly label: string }) {
    const [revealDelayMs] = useState(startOrContinuePeriod);

    useEffect(() => {
        mountedScreens++;
        return () => {
            mountedScreens--;
            shellOnScreen = false;
            lastHiddenAt = performance.now();
        };
    }, []);

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-50 grid place-items-center p-6"
        >
            <div aria-hidden="true" className="forest-backdrop" />
            <PixelLoader
                label={props.label}
                centered
                revealDelayMs={revealDelayMs}
                className="pixel-frame pixel-shadow w-full max-w-80 px-5 py-4 font-pixel text-lg text-starlight"
            />
        </div>
    );
}
