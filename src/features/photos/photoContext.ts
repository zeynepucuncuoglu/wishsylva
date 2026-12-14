import { createContext } from 'react';
import type { PhotoAsset } from '../../core/images/types';
import type { PhotoItem, UploadFeedback, UploadProgress } from './types';

export interface PhotoContextValue {
    readonly photos: readonly PhotoItem[];
    /** Non-null while a selection is being processed. */
    readonly progress: UploadProgress | null;
    /** Result of the most recent upload, until dismissed or replaced. */
    readonly feedback: UploadFeedback | null;
    /** Processes a selection. Ignored while another selection is processing. */
    readonly addFiles: (files: readonly File[]) => Promise<void>;
    /**
     * Sets the photo list (opening a project, removal, undo/redo). Releases
     * thumbnails of photos that are gone. Throws while uploads are
     * processing. Removal is done through the history layer so it can be
     * undone.
     */
    readonly replacePhotos: (assets: readonly PhotoAsset[]) => void;
    readonly dismissFeedback: () => void;
}

export const PhotoContext = createContext<PhotoContextValue | null>(null);
