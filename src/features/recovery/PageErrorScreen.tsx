import { Link, useLocation } from 'react-router';
import Button from '../../components/ui/Button';
import { buttonClassName } from '../../components/ui/buttonStyles';
import ForestBackdrop from '../../components/ui/ForestBackdrop';
import PixelPanel from '../../components/ui/PixelPanel';
import SaveStatusIndicator from '../persistence/SaveStatusIndicator';
import { useProject } from '../persistence/useProject';
import { isChunkLoadError } from './isChunkLoadError';

/**
 * Shown when a page fails to load or render. Reloading is the fix, but it
 * must not lose work: while changes are still being saved the reload
 * waits, and when they cannot be saved the user is told before choosing
 * to reload anyway. (The beforeunload prompt is a second safeguard.)
 */
export default function PageErrorScreen(props: { readonly error: unknown }) {
    const { saveStatus } = useProject();
    const { pathname } = useLocation();
    const isSaving =
        saveStatus.kind === 'pending' || saveStatus.kind === 'saving';
    const wouldLoseWork =
        saveStatus.kind === 'error' || saveStatus.kind === 'unavailable';

    return (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
            <ForestBackdrop subdued />
            <PixelPanel
                title="This page couldn't be opened"
                icon="sparkle"
                className="w-full max-w-md"
            >
                <div className="space-y-3">
                    <p role="alert">
                        {isChunkLoadError(props.error)
                            ? 'Part of Dreamboard could not be downloaded. Check your internet connection, then reload. If Dreamboard was just updated, reloading loads the new version.'
                            : 'Something went wrong while showing this page. Reloading usually fixes it.'}
                    </p>
                    <div className="pixel-frame-quiet pixel-frame-sm px-3 py-1">
                        <SaveStatusIndicator />
                    </div>
                    {saveStatus.kind === 'error' && (
                        <p className="text-glow">
                            Reloading now would lose your latest changes. Retry
                            saving first.
                        </p>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                        <Button
                            variant={wouldLoseWork ? 'danger' : 'primary'}
                            busy={isSaving}
                            onClick={() => window.location.reload()}
                        >
                            {isSaving
                                ? 'Saving your changes…'
                                : wouldLoseWork
                                  ? 'Reload anyway'
                                  : 'Reload'}
                        </Button>
                        {pathname !== '/' && (
                            <Link
                                to="/"
                                className={buttonClassName('secondary', 'md')}
                            >
                                Back to start
                            </Link>
                        )}
                    </div>
                </div>
            </PixelPanel>
        </div>
    );
}
