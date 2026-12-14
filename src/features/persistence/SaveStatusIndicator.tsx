import type { ReactNode } from 'react';
import { useProject } from './useProject';

interface SaveStatusIndicatorProps {
    /**
     * Editor header: routine states use short text and the storage
     * durability hint is left out (render StorageDurabilityHint elsewhere).
     * Problems and the restore notice always show in full.
     */
    readonly compact?: boolean;
}

/**
 * Autosave state, plus the restore notice. Problems are shown with a clear
 * next step; routine states are short and announced politely.
 */
export default function SaveStatusIndicator(props: SaveStatusIndicatorProps) {
    const compact = props.compact === true;
    const { saveStatus, retrySave, restoreNotice, dismissRestoreNotice } =
        useProject();
    const buttonClass =
        'ml-2 min-h-9 cursor-pointer font-semibold underline hover:text-starlight';

    let message: ReactNode;
    let isProblem = false;
    switch (saveStatus.kind) {
        case 'saved':
            message = compact
                ? 'Saved on this device'
                : 'All changes saved on this device';
            break;
        case 'pending':
        case 'saving':
            message = 'Saving…';
            break;
        case 'error':
            isProblem = true;
            message = (
                <>
                    {saveStatus.reason === 'quota'
                        ? 'Not saved: this browser is out of storage space. Remove some photos or free up space on your device, then retry.'
                        : 'Your latest changes could not be saved.'}
                    <button
                        type="button"
                        className={buttonClass}
                        onClick={retrySave}
                    >
                        Retry
                    </button>
                </>
            );
            break;
        case 'conflict':
            isProblem = true;
            message = (
                <>
                    This project was changed in another tab, so this tab stopped
                    saving to avoid overwriting it. Reload to continue with the
                    latest version.
                    <button
                        type="button"
                        className={buttonClass}
                        onClick={() => window.location.reload()}
                    >
                        Reload
                    </button>
                </>
            );
            break;
        case 'unavailable':
            isProblem = true;
            message =
                'Saving is unavailable in this browser (for example in some private windows). Your work will be lost when this tab closes; export your wallpaper before leaving.';
            break;
    }

    return (
        <div className="space-y-1 text-sm">
            {/* Routine saving is not announced (it would interrupt screen
                reader users after every edit); problems are. */}
            {isProblem ? (
                <p role="alert" className="text-ember">
                    {message}
                </p>
            ) : (
                <p className="text-mist">{message}</p>
            )}
            {!compact && <StorageDurabilityHint />}
            {restoreNotice !== null && (
                <p role="alert" className="text-glow">
                    {restoreNotice}
                    <button
                        type="button"
                        className={buttonClass}
                        onClick={dismissRestoreNotice}
                    >
                        Dismiss
                    </button>
                </p>
            )}
        </div>
    );
}

/** Shown when the browser did not grant persistent storage. */
export function StorageDurabilityHint() {
    const { saveStatus, isStoragePersisted } = useProject();
    if (isStoragePersisted !== false || saveStatus.kind === 'unavailable') {
        return null;
    }
    return (
        <p className="text-sm text-mist">
            Note: this browser may clear saved projects if the device runs low
            on space. Export wallpapers you want to keep.
        </p>
    );
}
