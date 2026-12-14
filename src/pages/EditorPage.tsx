import {
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import Button from '../components/ui/Button';
import { buttonClassName } from '../components/ui/buttonStyles';
import ForestBackdrop from '../components/ui/ForestBackdrop';
import Icon from '../components/ui/Icon';
import Logo from '../components/ui/Logo';
import PixelLoader from '../components/ui/PixelLoader';
import { getDeviceGeometry } from '../core/coordinates/deviceSpace';
import { getDeviceById } from '../core/devices/registry';
import type { PhotoAsset } from '../core/images/types';
import { canReorder } from '../core/placements/boardReducer';
import { widthForAspectChange } from '../core/placements/crop';
import {
    aspectRatiosById,
    placementAspectRatio,
} from '../core/placements/geometry';
import type { CropRect, LayerDirection } from '../core/placements/types';
import { useBoard } from '../features/board/useBoard';
import UndoRedoControls from '../features/history/UndoRedoControls';
import { useHistory } from '../features/history/useHistory';
import CropDialog from '../features/editor/CropDialog';
import EditorCanvas from '../features/editor/EditorCanvas';
import EditorToolbar from '../features/editor/EditorToolbar';
import PhotoDrawer from '../features/editor/PhotoDrawer';
import { useWorkingCopyImages } from '../features/editor/useWorkingCopyImages';
import { scatterArea } from '../features/editor/workspaceFit';
import ExportDialog from '../features/export/ExportDialog';
import SaveStatusIndicator, {
    StorageDurabilityHint,
} from '../features/persistence/SaveStatusIndicator';
import { useProject } from '../features/persistence/useProject';
import PhotoLibrary from '../features/photos/PhotoLibrary';
import { usePhotos } from '../features/photos/usePhotos';
import { useElementSize } from '../hooks/useElementSize';

type OpenDialog = 'crop' | 'export' | null;

const NO_ASSETS: readonly PhotoAsset[] = [];

export default function EditorPage() {
    const [searchParams] = useSearchParams();
    const { photos } = usePhotos();
    const board = useBoard();
    const project = useProject();
    const history = useHistory();
    const { syncAssets } = board;

    // Checked only on entry: removing every photo while editing must not
    // redirect the user away. The saved project is already restored here
    // (ProjectProvider renders routes only after restoring).
    const [hadPhotosOnEntry] = useState(() => photos.length > 0);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const libraryId = useId();
    const libraryButtonRef = useRef<HTMLButtonElement>(null);

    // The project's device is authoritative; the URL only mirrors it.
    const deviceId = project.deviceId;
    const device = deviceId === null ? undefined : getDeviceById(deviceId);
    const geometry = useMemo(
        () => (device === undefined ? null : getDeviceGeometry(device)),
        [device],
    );

    const assets = useMemo(() => photos.map((photo) => photo.asset), [photos]);
    const aspectRatios = useMemo(() => aspectRatiosById(assets), [assets]);
    const assetsById = useMemo(
        () => new Map(assets.map((asset) => [asset.id, asset])),
        [assets],
    );

    // Placements of removed assets are hidden immediately and pruned by sync.
    const placements = useMemo(
        () => board.placements.filter((p) => assetsById.has(p.assetId)),
        [board.placements, assetsById],
    );

    // Scatter newly added photos around the device, across the workspace
    // visible beside it; drop placements of deleted photos. Waits for the
    // workspace's first measurement. Resizing never moves placed photos
    // (sync only places photos it has not seen).
    const [workspaceRef, workspaceSize] = useElementSize<HTMLElement>();
    useEffect(() => {
        if (geometry !== null && workspaceSize !== null) {
            syncAssets(assets, geometry, scatterArea(geometry, workspaceSize));
        }
    }, [assets, geometry, syncAssets, workspaceSize]);

    // Decode working copies only for assets that are on the board, once per
    // asset (shared by all of its placements).
    const placedAssets = useMemo(() => {
        const placedIds = new Set(placements.map((p) => p.assetId));
        return assets.filter((asset) => placedIds.has(asset.id));
    }, [assets, placements]);
    // While exporting, release the editor's decoded images (up to ~7 MB
    // each) so full-resolution decoding has the memory; they reload after.
    const images = useWorkingCopyImages(
        openDialog === 'export' ? NO_ASSETS : placedAssets,
    );

    // Recomputed on every render; the hook above re-renders on each load.
    const imageProgress = images.progress();

    const selected =
        selectedId !== null && placements.some((p) => p.id === selectedId)
            ? selectedId
            : null;

    const deleteSelected = useCallback(() => {
        if (selected !== null) {
            history.deletePlacement(selected);
            setSelectedId(null);
        }
    }, [history, selected]);

    // Keyboard: Delete/Backspace removes the selected photo, Escape
    // deselects. Disabled while a dialog is open.
    useEffect(() => {
        if (openDialog !== null) {
            return;
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (isTextInput(event.target)) {
                return;
            }
            if (event.key === 'Delete' || event.key === 'Backspace') {
                if (selected !== null) {
                    event.preventDefault();
                    deleteSelected();
                }
            } else if (event.key === 'Escape') {
                setSelectedId(null);
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selected, deleteSelected, openDialog]);

    if (device === undefined || geometry === null || !hadPhotosOnEntry) {
        return <Navigate to="/" replace />;
    }
    if (searchParams.get('device') !== device.id) {
        return (
            <Navigate
                to={`/editor?device=${encodeURIComponent(device.id)}`}
                replace
            />
        );
    }

    const handleAddToBoard = (asset: PhotoAsset) => {
        setSelectedId(history.addPlacement(asset, geometry));
    };

    const handleReorder = (direction: LayerDirection) => {
        if (selected !== null) {
            history.reorderPlacement(selected, direction);
        }
    };

    const handleDuplicate = () => {
        if (selected !== null) {
            setSelectedId(history.duplicatePlacement(selected));
        }
    };

    const selectedPlacement =
        selected === null
            ? undefined
            : placements.find((p) => p.id === selected);
    const selectedAsset =
        selectedPlacement === undefined
            ? undefined
            : assetsById.get(selectedPlacement.assetId);

    const handleApplyCrop = (crop: CropRect) => {
        if (selectedPlacement !== undefined && selectedAsset !== undefined) {
            // Keep the photo's longest edge when its shape changes.
            const width = widthForAspectChange(
                selectedPlacement.width,
                placementAspectRatio(selectedAsset, selectedPlacement),
                placementAspectRatio(selectedAsset, { crop }),
            );
            history.updatePlacement(selectedPlacement.id, { crop, width });
        }
        setOpenDialog(null);
    };

    const closeLibrary = () => {
        setIsLibraryOpen(false);
        libraryButtonRef.current?.focus();
    };

    // Full-height layout: compact header, then the workspace (the canvas
    // is transparent, so the subdued forest shows around the phone). Tools
    // float on the left on large screens and sit in a bottom bar on small
    // ones; the photo library opens as a drawer over the workspace.
    return (
        <div className="relative flex h-dvh flex-col overflow-hidden">
            <ForestBackdrop subdued />

            <header className="relative z-20 flex items-center gap-1.5 border-b-2 border-forest bg-midnight/75 px-2 py-1.5 sm:gap-3 sm:px-4">
                <Link
                    to="/"
                    className={buttonClassName('secondary', 'md')}
                    aria-label="Back to projects and photos"
                    title="Back to projects and photos"
                >
                    <Icon name="chevron-left" />
                    <span className="hidden sm:inline">Projects</span>
                </Link>
                <Logo compact />
                <h1 className="sr-only">
                    Wallpaper editor for {device.displayName}
                </h1>
                <span className="min-w-0 flex-1 truncate text-center text-sm text-mist">
                    <span className="hidden lg:inline">
                        {device.displayName} · {device.resolution.width} ×{' '}
                        {device.resolution.height} px
                    </span>
                </span>
                <UndoRedoControls
                    compact
                    shortcutsEnabled={openDialog === null}
                />
                <Button
                    variant="primary"
                    icon="download"
                    onClick={() => setOpenDialog('export')}
                >
                    Export<span className="hidden sm:inline"> wallpaper</span>
                </Button>
            </header>

            <main ref={workspaceRef} className="relative min-h-0 flex-1">
                <EditorCanvas
                    deviceName={device.displayName}
                    geometry={geometry}
                    placements={placements}
                    assetsById={assetsById}
                    images={images}
                    selectedId={selected}
                    onSelect={setSelectedId}
                    onChange={history.updatePlacement}
                    fitVersion={board.autoPlacementVersion}
                />

                {/* Status and hint float at the top of the workspace. */}
                <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex flex-col items-center gap-1 text-center">
                    <div className="pointer-events-auto max-w-lg bg-midnight/70 px-2 py-0.5">
                        <SaveStatusIndicator compact />
                    </div>
                    {selected === null && placements.length > 0 && (
                        <p className="bg-midnight/70 px-2 py-0.5 text-sm text-mist">
                            Tap a photo to select it.
                        </p>
                    )}
                    {imageProgress.completed < imageProgress.total && (
                        <PixelLoader
                            label={`Loading photos ${imageProgress.completed} of ${imageProgress.total}`}
                            progress={imageProgress}
                            className="w-56 bg-midnight/80 px-2 py-1.5 text-sm text-mist"
                        />
                    )}
                </div>

                <PhotoDrawer
                    id={libraryId}
                    open={isLibraryOpen}
                    onClose={closeLibrary}
                >
                    <div className="space-y-3">
                        <PhotoLibrary
                            onAddToBoard={handleAddToBoard}
                            uploaderSize="compact"
                        />
                        <StorageDurabilityHint />
                    </div>
                </PhotoDrawer>
            </main>

            <div className="relative z-20 flex justify-center px-1 pb-2 lg:absolute lg:top-1/2 lg:left-3 lg:-translate-y-1/2 lg:p-0">
                <EditorToolbar
                    hasSelection={selected !== null}
                    canRaise={
                        selected !== null &&
                        canReorder(
                            placements,
                            selected,
                            'forward',
                            aspectRatios,
                        )
                    }
                    canLower={
                        selected !== null &&
                        canReorder(
                            placements,
                            selected,
                            'backward',
                            aspectRatios,
                        )
                    }
                    onReorder={handleReorder}
                    onCrop={() => setOpenDialog('crop')}
                    onDuplicate={handleDuplicate}
                    onDelete={deleteSelected}
                    isLibraryOpen={isLibraryOpen}
                    libraryId={libraryId}
                    onToggleLibrary={() => setIsLibraryOpen((open) => !open)}
                    libraryButtonRef={libraryButtonRef}
                />
            </div>

            {openDialog === 'crop' &&
                selectedPlacement !== undefined &&
                selectedAsset !== undefined && (
                    <CropDialog
                        asset={selectedAsset}
                        imageSrc={images.get(selectedAsset.id)?.src ?? null}
                        crop={selectedPlacement.crop}
                        onApply={handleApplyCrop}
                        onCancel={() => setOpenDialog(null)}
                    />
                )}
            {openDialog === 'export' && (
                <ExportDialog
                    device={device}
                    placements={placements}
                    assetsById={assetsById}
                    onClose={() => setOpenDialog(null)}
                />
            )}
        </div>
    );
}

function isTextInput(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT')
    );
}
