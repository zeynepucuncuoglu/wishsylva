import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { createId } from '../../core/ids/createId';
import type { PhotoAsset } from '../../core/images/types';
import { PhotoContext, type PhotoContextValue } from './photoContext';
import { processImage } from './processImage';
import { processPhotoFiles } from './processPhotoFiles';
import type { PhotoItem, UploadFeedback, UploadProgress } from './types';

interface PhotoProviderProps {
    readonly children: ReactNode;
}

/**
 * Holds the user's photos for the whole session (above the routes), so they
 * survive navigation between the welcome page and the editor.
 *
 * Object URL ownership: a thumbnail URL is created when its photo is added
 * and revoked when the photo leaves the list (replacePhotos). Both happen in event-driven code,
 * never during render or in effects, so StrictMode double-invocation cannot
 * leak or prematurely revoke URLs. The provider lives for the page lifetime;
 * remaining URLs are released when the document unloads.
 *
 * Persistence is handled by ProjectProvider (below this provider), which
 * restores photos through replacePhotos.
 */
export default function PhotoProvider(props: PhotoProviderProps) {
    const [photos, setPhotos] = useState<readonly PhotoItem[]>([]);
    const [progress, setProgress] = useState<UploadProgress | null>(null);
    const [feedback, setFeedback] = useState<UploadFeedback | null>(null);

    // Synchronous guard against overlapping selections (state updates are
    // not visible until the next render, a ref is).
    const isProcessingRef = useRef(false);
    /** Current items by asset id; owns their thumbnail URLs. */
    const itemsRef = useRef(new Map<string, PhotoItem>());

    const photoCount = photos.length;

    const addFiles = useCallback(
        async (files: readonly File[]) => {
            if (isProcessingRef.current || files.length === 0) {
                return;
            }
            isProcessingRef.current = true;
            setFeedback(null);
            setProgress({ completed: 0, total: files.length });

            try {
                const report = await processPhotoFiles({
                    files,
                    currentCount: photoCount,
                    processImage,
                    createId: () => createId(),
                    onProgress: setProgress,
                    onAccepted: (asset) => {
                        const thumbnailUrl = URL.createObjectURL(
                            asset.thumbnail,
                        );
                        const item = { asset, thumbnailUrl };
                        itemsRef.current.set(asset.id, item);
                        setPhotos((previous) => [...previous, item]);
                    },
                });

                setFeedback(
                    report.kind === 'limit-exceeded'
                        ? report
                        : {
                              kind: 'processed',
                              addedCount: report.accepted.length,
                              rejected: report.rejected,
                          },
                );
            } catch (error) {
                console.error('Unexpected error while adding photos', error);
                setFeedback({ kind: 'unexpected-error' });
            } finally {
                isProcessingRef.current = false;
                setProgress(null);
            }
        },
        [photoCount],
    );

    // Must stay referentially stable: ProjectProvider's restore effect
    // depends on it, so it reads current items from a ref, not from state.
    const replacePhotos = useCallback((assets: readonly PhotoAsset[]) => {
        if (isProcessingRef.current) {
            throw new Error(
                'Cannot replace photos while uploads are processing',
            );
        }
        const previous = itemsRef.current;
        const next = new Map<string, PhotoItem>();
        const items = assets.map((asset) => {
            // Keep the URL of a photo that stays (undo/redo), so its
            // thumbnail is not reloaded.
            const kept = previous.get(asset.id);
            const item =
                kept !== undefined && kept.asset === asset
                    ? kept
                    : {
                          asset,
                          thumbnailUrl: URL.createObjectURL(asset.thumbnail),
                      };
            next.set(asset.id, item);
            return item;
        });
        for (const [id, item] of previous) {
            if (next.get(id) !== item) {
                URL.revokeObjectURL(item.thumbnailUrl);
            }
        }
        itemsRef.current = next;
        setPhotos(items);
    }, []);

    const dismissFeedback = useCallback(() => setFeedback(null), []);

    const value = useMemo<PhotoContextValue>(
        () => ({
            photos,
            progress,
            feedback,
            addFiles,
            replacePhotos,
            dismissFeedback,
        }),
        [photos, progress, feedback, addFiles, replacePhotos, dismissFeedback],
    );

    return <PhotoContext value={value}>{props.children}</PhotoContext>;
}
