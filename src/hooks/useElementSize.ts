import { useCallback, useState } from 'react';
import type { Size } from '../core/coordinates/types';

/**
 * Tracks an element's content-box size (CSS pixels, floored to whole
 * pixels) with a ResizeObserver. Attach the returned callback ref to the
 * element. Size is null until the first measurement.
 *
 * Uses a React 19 callback ref with a cleanup function, so the observer is
 * disconnected when the element unmounts or changes.
 */
export function useElementSize<T extends Element>(): [
    (node: T | null) => (() => void) | undefined,
    Size | null,
] {
    const [size, setSize] = useState<Size | null>(null);

    const ref = useCallback((node: T | null) => {
        if (node === null) {
            return undefined;
        }
        const observer = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (entry === undefined) {
                return;
            }
            const width = Math.floor(entry.contentRect.width);
            const height = Math.floor(entry.contentRect.height);
            setSize((previous) =>
                previous !== null &&
                previous.width === width &&
                previous.height === height
                    ? previous
                    : { width, height },
            );
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return [ref, size];
}
