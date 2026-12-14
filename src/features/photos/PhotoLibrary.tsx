import { MAX_PHOTO_COUNT } from '../../core/images/constants';
import type { PhotoAsset } from '../../core/images/types';
import PhotoPreviewGrid from './PhotoPreviewGrid';
import PhotoUploader from './PhotoUploader';
import PhotoUploadStatus from './PhotoUploadStatus';
import { usePhotos } from './usePhotos';
import { useHistory } from '../history/useHistory';
import UndoRedoControls from '../history/UndoRedoControls';

interface PhotoLibraryProps {
    /** Editor only: adds another placement of a photo to the board. */
    readonly onAddToBoard?: (asset: PhotoAsset) => void;
    /** Shows Undo/Redo next to the photo counter (welcome page). */
    readonly showHistoryControls?: boolean;
    /** False while a dialog is open on the page. */
    readonly historyShortcutsEnabled?: boolean;
    readonly uploaderSize?: 'large' | 'compact';
    /** Caps the thumbnail area's height and scrolls it (welcome page). */
    readonly scrollPreviews?: boolean;
}

/**
 * Upload, status and preview UI. Used on both the welcome and editor
 * pages; the surrounding panel provides the heading.
 */
export default function PhotoLibrary(props: PhotoLibraryProps) {
    const { photos, progress, feedback, addFiles, dismissFeedback } =
        usePhotos();
    // Removal is undoable, so it goes through the history.
    const { removePhoto, canRemovePhotos } = useHistory();

    const isProcessing = progress !== null;
    const isAtLimit = photos.length >= MAX_PHOTO_COUNT;

    return (
        <div className="space-y-4">
            <PhotoUploader
                onFilesSelected={(files) => void addFiles(files)}
                disabled={isProcessing || isAtLimit}
                size={props.uploaderSize}
            />
            {isAtLimit && (
                <p className="text-glow">
                    You've reached the limit of {MAX_PHOTO_COUNT} photos. Remove
                    some to add more.
                </p>
            )}

            <PhotoUploadStatus
                progress={progress}
                feedback={feedback}
                onDismiss={dismissFeedback}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-mist">
                    <span className="font-semibold text-starlight">
                        {photos.length}
                    </span>{' '}
                    / {MAX_PHOTO_COUNT} photos
                </p>
                {props.showHistoryControls === true && (
                    <UndoRedoControls
                        shortcutsEnabled={props.historyShortcutsEnabled}
                    />
                )}
            </div>

            <div
                className={
                    props.scrollPreviews === true
                        ? 'max-h-[15.5rem] overflow-y-auto overscroll-contain pt-1 pr-2'
                        : 'pt-1'
                }
            >
                <PhotoPreviewGrid
                    photos={photos}
                    onRemove={removePhoto}
                    canRemove={canRemovePhotos}
                    onAddToBoard={props.onAddToBoard}
                />
            </div>
        </div>
    );
}
