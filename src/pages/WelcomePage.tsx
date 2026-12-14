import { useState } from 'react';
import { getDeviceById } from '../core/devices/registry';
import DeviceSelector from '../features/welcome/DeviceSelector';
import { Link, useNavigate } from 'react-router';
import Button from '../components/ui/Button';
import ForestBackdrop from '../components/ui/ForestBackdrop';
import Icon from '../components/ui/Icon';
import Logo from '../components/ui/Logo';
import PixelArt from '../components/ui/PixelArt';
import PixelDialog from '../components/ui/PixelDialog';
import PixelPanel from '../components/ui/PixelPanel';
import { useBoard } from '../features/board/useBoard';
import PhotoLibrary from '../features/photos/PhotoLibrary';
import { usePhotos } from '../features/photos/usePhotos';
import ProjectManager from '../features/persistence/ProjectManager';
import SaveStatusIndicator from '../features/persistence/SaveStatusIndicator';
import { useProject } from '../features/persistence/useProject';

export default function WelcomePage() {
    const { photos, progress } = usePhotos();
    const project = useProject();
    const navigate = useNavigate();
    const [isProjectsOpen, setIsProjectsOpen] = useState(false);

    const { placements } = useBoard();
    // Tied to the project it was shown for, so it disappears after
    // switching projects.
    const [layoutNotice, setLayoutNotice] = useState<{
        readonly projectId: string;
        readonly text: string;
    } | null>(null);

    // The device is part of the saved project. New projects have none: the
    // user must choose one (no silent default). Unknown or invalid stored
    // ids also resolve to undefined, so the user chooses again.
    const selectedDevice =
        project.deviceId === null ? undefined : getDeviceById(project.deviceId);

    const hasDevice = selectedDevice !== undefined;
    const hasPhotos = photos.length > 0;
    const isProcessing = progress !== null;
    const canContinue = hasDevice && hasPhotos && !isProcessing;

    function handleSelectDevice(deviceId: string) {
        const next = getDeviceById(deviceId);
        if (next === undefined) {
            return;
        }
        const previous = selectedDevice?.resolution;
        const sizeChanged =
            previous !== undefined &&
            (previous.width !== next.resolution.width ||
                previous.height !== next.resolution.height);
        // Placements keep their coordinates; nothing is moved or cropped.
        setLayoutNotice(
            sizeChanged && placements.length > 0
                ? {
                      projectId: project.projectId,
                      text: 'Screen size changed. Your photos keep their positions; review your layout in the editor.',
                  }
                : null,
        );
        project.setDeviceId(deviceId);
    }

    function handleContinue() {
        if (!canContinue) {
            return;
        }
        navigate(`/editor?device=${encodeURIComponent(selectedDevice.id)}`);
    }

    return (
        <div className="relative min-h-dvh">
            <ForestBackdrop />

            <header className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 pt-4 sm:grid-cols-[1fr_auto_1fr] sm:items-start">
                <div className="flex justify-end sm:col-start-3 sm:row-start-1">
                    <Button
                        icon="folder"
                        onClick={() => setIsProjectsOpen(true)}
                    >
                        Saved projects
                    </Button>
                </div>
                <div className="flex justify-center sm:col-start-2 sm:row-start-1">
                    <Logo />
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 pt-5 pb-10">
                <div className="flex flex-col items-center gap-3">
                    <h1 className="relative px-0 text-center font-display text-[2.05rem] leading-[1.08] text-starlight [text-shadow:3px_3px_0_var(--color-midnight)] sm:px-14 sm:text-6xl lg:text-7xl">
                        <Icon
                            name="sparkle"
                            scale={3}
                            className="absolute top-2 left-0 hidden text-glow sm:block"
                        />
                        <span className="block">Make your dreams</span>{' '}
                        <span className="block">your wallpaper.</span>
                        <Icon
                            name="sparkle"
                            scale={3}
                            className="absolute right-0 bottom-1 hidden text-glow sm:block"
                        />
                    </h1>
                    <PixelArt name="divider" scale={3} className="max-w-full" />
                </div>

                <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <PixelPanel
                        title="Add your photos"
                        icon="sparkle"
                        decorated
                    >
                        <PhotoLibrary
                            showHistoryControls
                            historyShortcutsEnabled={!isProjectsOpen}
                            uploaderSize={hasPhotos ? 'compact' : 'large'}
                            scrollPreviews
                        />
                    </PixelPanel>
                    <PixelPanel title="Choose a device" icon="phone">
                        <DeviceSelector
                            selected={selectedDevice}
                            onSelect={handleSelectDevice}
                            notice={
                                layoutNotice?.projectId === project.projectId
                                    ? layoutNotice.text
                                    : null
                            }
                        />
                    </PixelPanel>
                </div>

                {/* Sticky so the main action stays reachable with long
                    photo lists, especially on phones. */}
                <div className="sticky bottom-0 z-10 mt-8 flex flex-col items-center gap-2 pt-4 pb-4 max-sm:-mx-4 max-sm:border-t-2 max-sm:border-forest max-sm:bg-midnight/95 max-sm:px-4 text-center">
                    <Button
                        variant="primary"
                        size="lg"
                        icon="sparkle"
                        onClick={handleContinue}
                        disabled={!canContinue}
                        aria-describedby="continue-hint"
                        className="w-full max-w-md"
                    >
                        Create my vision board
                    </Button>
                    <p
                        id="continue-hint"
                        className="text-mist [text-shadow:1px_1px_0_var(--color-midnight)]"
                    >
                        {!hasDevice
                            ? 'Choose your phone to continue.'
                            : !hasPhotos
                              ? 'Add at least one photo to continue.'
                              : isProcessing
                                ? 'Please wait until your photos finish processing.'
                                : 'Arrange your photos on the phone screen next.'}
                    </p>
                </div>
                <div className="mt-2 flex justify-center">
                    <div className="pixel-frame-quiet pixel-frame-sm max-w-xl px-3 py-1">
                        <SaveStatusIndicator />
                    </div>
                </div>
            </main>

            <footer className="pb-6 text-center text-sm text-mist [text-shadow:1px_1px_0_var(--color-midnight)]">
                <nav aria-label="Legal">
                    <Link
                        to="/privacy"
                        className="inline-block px-2 py-2 underline hover:text-starlight"
                    >
                        Privacy
                    </Link>
                    <span aria-hidden="true">·</span>
                    <Link
                        to="/licenses"
                        className="inline-block px-2 py-2 underline hover:text-starlight"
                    >
                        Licenses
                    </Link>
                </nav>
            </footer>

            {isProjectsOpen && (
                <PixelDialog
                    title="Saved projects"
                    onClose={() => setIsProjectsOpen(false)}
                >
                    <ProjectManager
                        onSwitched={() => setIsProjectsOpen(false)}
                    />
                </PixelDialog>
            )}
        </div>
    );
}
