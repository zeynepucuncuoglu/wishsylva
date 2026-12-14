import { useEffect, useState, useSyncExternalStore } from 'react';
import type { PhotoAsset } from '../../core/images/types';
import { WorkingCopyImageCache } from './WorkingCopyImageCache';

/**
 * Loads the working copy of every asset once and releases images of
 * removed assets. Re-renders when images finish loading.
 * All resources are released when the editor unmounts.
 */
export function useWorkingCopyImages(
    assets: readonly PhotoAsset[],
): WorkingCopyImageCache {
    const [cache] = useState(() => new WorkingCopyImageCache());

    useEffect(() => {
        cache.sync(assets);
    }, [cache, assets]);

    useEffect(() => () => cache.dispose(), [cache]);

    // Subscribing makes the component re-render when an image loads.
    useSyncExternalStore(cache.subscribe, cache.getVersion);

    return cache;
}
