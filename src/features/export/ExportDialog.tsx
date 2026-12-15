import { useEffect, useMemo, useRef, useState } from 'react';
import Button from '../../components/ui/Button';
import { buttonClassName } from '../../components/ui/buttonStyles';
import Icon from '../../components/ui/Icon';
import PixelDialog from '../../components/ui/PixelDialog';
import PixelLoader from '../../components/ui/PixelLoader';
import type { DeviceProfile } from '../../core/devices/types';
import { planExport } from '../../core/export/planExport';
import type { PhotoAsset } from '../../core/images/types';
import type { Placement } from '../../core/placements/types';
import {
    renderWallpaper,
    type RenderFailureReason,
    type RenderProgress,
} from './renderWallpaper';

interface ExportDialogProps {
    readonly device: DeviceProfile;
    /** Bottom to top; only placements whose asset exists. */
    readonly placements: readonly Placement[];
    readonly assetsById: ReadonlyMap<string, PhotoAsset>;
    readonly onClose: () => void;
}

type ExportState =
    | { readonly kind: 'idle' }
    | { readonly kind: 'rendering'; readonly progress: RenderProgress | null }
    | {
          readonly kind: 'done';
          readonly file: File;
          readonly url: string;
      }
    | {
          readonly kind: 'failed';
          readonly reason:
              Exclude<RenderFailureReason, 'cancelled'> | 'unexpected';
          readonly fileName?: string;
      };

/**
 * Renders the wallpaper at the device's exact resolution from the
 * full-resolution photos (never the editor working copies) and offers it
 * for download or sharing.
 */
export default function ExportDialog(props: ExportDialogProps) {
    const { device, placements, assetsById } = props;
    const { width, height } = device.resolution;
    const [state, setState] = useState<ExportState>({ kind: 'idle' });
    const abortRef = useRef<AbortController | null>(null);
    const resultUrlRef = useRef<string | null>(null);

    const plan = useMemo(
        () =>
            planExport({
                resolution: device.resolution,
                placements,
                assetSizes: assetsById,
            }),
        [device.resolution, placements, assetsById],
    );
    const photoCount = plan.operations.length;

    // Stop rendering and release the result when the dialog closes.
    useEffect(
        () => () => {
            abortRef.current?.abort();
            if (resultUrlRef.current !== null) {
                URL.revokeObjectURL(resultUrlRef.current);
                resultUrlRef.current = null;
            }
        },
        [],
    );

    const releaseResult = () => {
        if (resultUrlRef.current !== null) {
            URL.revokeObjectURL(resultUrlRef.current);
            resultUrlRef.current = null;
        }
    };

    const startExport = async () => {
        releaseResult();
        const controller = new AbortController();
        abortRef.current = controller;
        setState({ kind: 'rendering', progress: null });

        const sources = new Map<string, Blob>();
        for (const op of plan.operations) {
            const asset = assetsById.get(op.assetId);
            if (asset !== undefined) {
                sources.set(op.assetId, asset.renderSource);
            }
        }

        try {
            const result = await renderWallpaper({
                plan,
                sources,
                signal: controller.signal,
                onProgress: (progress) => {
                    if (!controller.signal.aborted) {
                        setState({ kind: 'rendering', progress });
                    }
                },
            });
            if (controller.signal.aborted) {
                return; // Cancelled or dialog closed.
            }
            if (result.success) {
                const fileName = `wishsylva-${device.id}-${width}x${height}.png`;
                const file = new File([result.blob], fileName, {
                    type: 'image/png',
                });
                const url = URL.createObjectURL(file);
                resultUrlRef.current = url;
                setState({ kind: 'done', file, url });
            } else if (result.reason === 'cancelled') {
                setState({ kind: 'idle' });
            } else {
                setState({
                    kind: 'failed',
                    reason: result.reason,
                    fileName:
                        result.assetId === undefined
                            ? undefined
                            : assetsById.get(result.assetId)?.file.name,
                });
            }
        } catch (error) {
            console.error('Export failed unexpectedly', error);
            if (!controller.signal.aborted) {
                setState({ kind: 'failed', reason: 'unexpected' });
            }
        } finally {
            if (abortRef.current === controller) {
                abortRef.current = null;
            }
        }
    };

    const cancelExport = () => {
        abortRef.current?.abort();
        abortRef.current = null;
        setState({ kind: 'idle' });
    };

    const share = async (file: File) => {
        try {
            await navigator.share({
                files: [file],
                title: 'Wishsylva wallpaper',
            });
        } catch (error) {
            // AbortError: the user closed the share sheet.
            if (!(
                error instanceof DOMException && error.name === 'AbortError'
            )) {
                console.error('Sharing failed', error);
            }
        }
    };

    const canShare = (file: File) =>
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

    return (
        <PixelDialog title="Export wallpaper" size="sm" onClose={props.onClose}>
            <div role="status" aria-live="polite" className="space-y-3">
                {state.kind === 'idle' && (
                    <>
                        <p>
                            Creates a {width} × {height} PNG for{' '}
                            {device.displayName} from the original photos. Only
                            what is inside the screen is included.
                        </p>
                        {photoCount === 0 && (
                            <p className="text-glow">
                                No photos are on the screen yet. Drag photos
                                onto the screen first.
                            </p>
                        )}
                    </>
                )}

                {state.kind === 'rendering' && (
                    <PixelLoader
                        label={describeProgress(state.progress, photoCount)}
                        progress={
                            state.progress?.phase === 'drawing'
                                ? state.progress
                                : undefined
                        }
                        revealDelayMs={0}
                    />
                )}

                {state.kind === 'failed' && (
                    <p role="alert" className="text-ember">
                        {describeFailure(state.reason, state.fileName)}
                    </p>
                )}

                {state.kind === 'done' && (
                    <>
                        <p>Your wallpaper is ready.</p>
                        <img
                            src={state.url}
                            alt="Exported wallpaper preview"
                            className="pixel-frame-quiet pixel-frame-sm mx-auto max-h-[45vh]"
                        />
                    </>
                )}
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
                {state.kind === 'rendering' ? (
                    <Button onClick={cancelExport}>Cancel export</Button>
                ) : (
                    <Button onClick={props.onClose}>Close</Button>
                )}

                {(state.kind === 'idle' || state.kind === 'failed') && (
                    <Button
                        variant="primary"
                        icon="download"
                        disabled={photoCount === 0}
                        onClick={() => void startExport()}
                    >
                        {state.kind === 'failed' ? 'Try again' : 'Export'}
                    </Button>
                )}

                {state.kind === 'done' && (
                    <>
                        {canShare(state.file) && (
                            <Button onClick={() => void share(state.file)}>
                                Share…
                            </Button>
                        )}
                        <a
                            href={state.url}
                            download={state.file.name}
                            className={`${buttonClassName('primary', 'md')} gap-2`}
                        >
                            <Icon name="download" />
                            Download PNG
                        </a>
                    </>
                )}
            </div>
        </PixelDialog>
    );
}

function describeProgress(
    progress: RenderProgress | null,
    total: number,
): string {
    if (progress === null) {
        return 'Preparing…';
    }
    if (progress.phase === 'encoding') {
        return 'Creating the PNG file…';
    }
    const current = Math.min(progress.completed + 1, progress.total);
    return `Drawing photo ${current} of ${total}…`;
}

function describeFailure(
    reason: Exclude<RenderFailureReason, 'cancelled'> | 'unexpected',
    fileName: string | undefined,
): string {
    switch (reason) {
        case 'photo-unreadable':
            return `The photo ${fileName === undefined ? '' : `"${fileName}" `}could not be read at full resolution. Remove it, add it again, and export again.`;
        case 'canvas-unavailable':
            return 'Your browser did not have enough memory to create the wallpaper. Close other tabs or apps and try again.';
        case 'encoding-failed':
            return 'The wallpaper image could not be created, probably because memory ran low. Close other tabs or apps and try again.';
        case 'unexpected':
            return 'Something went wrong while exporting. Please try again.';
    }
}
