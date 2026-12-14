import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import Button from '../../components/ui/Button';
import ForestBackdrop from '../../components/ui/ForestBackdrop';
import LoadingScreen from '../../components/ui/LoadingScreen';
import PixelPanel from '../../components/ui/PixelPanel';
import { createId } from '../../core/ids/createId';
import type { PhotoAsset } from '../../core/images/types';
import type { ProjectDocument } from '../../core/persistence/records';
import { useBoard } from '../board/useBoard';
import { useHistory } from '../history/useHistory';
import { usePhotos } from '../photos/usePhotos';
import { openDatabase } from './database';
import {
    ProjectContext,
    type PersistenceStatus,
    type ProjectActionResult,
    type ProjectContextValue,
} from './projectContext';
import {
    IndexedDbProjectStore,
    type LoadProjectResult,
    type ProjectStore,
} from './projectRepository';
import { ProjectSaver } from './ProjectSaver';

interface ProjectProviderProps {
    readonly children: ReactNode;
}

/** The project currently open in this tab. */
interface Session {
    /** Null when IndexedDB is unavailable: work is kept in memory only. */
    readonly store: ProjectStore | null;
    readonly saver: ProjectSaver | null;
    readonly projectId: string;
    readonly name: string;
    readonly createdAt: number;
    readonly deviceId: string | null;
}

interface ProjectToOpen {
    readonly document: ProjectDocument;
    readonly assets: readonly PhotoAsset[];
    /** Null for a project that has never been saved. */
    readonly revision: number | null;
    readonly orphanAssetIds: readonly string[];
}

interface LoadFailure {
    readonly reason: 'unreadable' | 'error';
    readonly store: ProjectStore | null;
}

/**
 * Restores the last project before any page renders, then keeps it saved
 * in IndexedDB as the user works (see ProjectSaver).
 *
 * Must be rendered inside PhotoProvider, BoardProvider and HistoryProvider
 * (it resets the history when another project opens). The photos and
 * the board stay the single source of truth; this provider only restores
 * them (replacePhotos / replaceBoard) and watches them for changes.
 */
export default function ProjectProvider(props: ProjectProviderProps) {
    const { photos, progress, replacePhotos, dismissFeedback } = usePhotos();
    const { placements, seenAssetIds, replaceBoard } = useBoard();
    const {
        reset: resetHistory,
        retainedAssets,
        canRemovePhotos,
    } = useHistory();
    const [session, setSession] = useState<Session | null>(null);
    const [failure, setFailure] = useState<LoadFailure | null>(null);
    const [saveStatus, setSaveStatus] = useState<PersistenceStatus>({
        kind: 'saved',
    });
    const [restoreNotice, setRestoreNotice] = useState<string | null>(null);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [isStoragePersisted, setIsStoragePersisted] = useState<
        boolean | null
    >(null);

    // Only the active saver may report status (a replaced saver may still
    // finish a write in the background).
    const activeSaverRef = useRef<ProjectSaver | null>(null);
    const isSwitchingRef = useRef(false);
    const persistRequestedRef = useRef(false);
    // Latest upload state, for checks after an await (closures are stale).
    const isProcessingRef = useRef(false);
    useEffect(() => {
        isProcessingRef.current = !canRemovePhotos;
    }, [canRemovePhotos]);

    /**
     * Makes a project the open one. Photos, board and session are all set
     * in the same synchronous block, so React renders them together and the
     * autosave effect never sees one project's photos with another's id.
     */
    const open = useCallback(
        (store: ProjectStore | null, project: ProjectToOpen) => {
            activeSaverRef.current?.dispose();
            const { document } = project;
            let saver: ProjectSaver | null = null;
            if (store !== null) {
                const created: ProjectSaver = new ProjectSaver({
                    store,
                    projectId: document.id,
                    baseline:
                        project.revision === null
                            ? { revision: 0, document: null, assetIds: [] }
                            : {
                                  revision: project.revision,
                                  document,
                                  // Leftover records (kept for undo in an
                                  // earlier session) are deleted by the
                                  // first save.
                                  assetIds: [
                                      ...document.assetIds,
                                      ...project.orphanAssetIds,
                                  ],
                              },
                    onStatusChange: (status) => {
                        if (activeSaverRef.current === created) {
                            setSaveStatus(status);
                        }
                    },
                });
                saver = created;
            }
            activeSaverRef.current = saver;

            replacePhotos(project.assets);
            replaceBoard(document.placements, document.seenAssetIds, {
                refitView: true,
            });
            // Undo history and upload messages belong to the old project.
            resetHistory();
            dismissFeedback();
            setSession({
                store,
                saver,
                projectId: document.id,
                name: document.name,
                createdAt: document.createdAt,
                deviceId: document.deviceId,
            });
            setSaveStatus(
                store === null ? { kind: 'unavailable' } : { kind: 'saved' },
            );
            setFailure(null);
        },
        [replacePhotos, replaceBoard, resetHistory, dismissFeedback],
    );

    // The restore effect must run once per attempt, never because a
    // callback identity changed, so it reads `open` through a ref.
    const openRef = useRef(open);
    useEffect(() => {
        openRef.current = open;
    }, [open]);

    // Restore the last project once on startup (and on "Try again").
    useEffect(() => {
        const open = openRef.current;
        let cancelled = false;
        void (async () => {
            let db: IDBDatabase | null = null;
            let store: ProjectStore | null = null;
            try {
                db = await openDatabase();
                store = new IndexedDbProjectStore(db);
            } catch (error) {
                console.warn('IndexedDB unavailable; not saving', error);
            }
            if (cancelled) {
                db?.close();
                return;
            }
            if (store === null) {
                open(null, emptyProject(null));
                return;
            }
            try {
                const currentId = await store.getCurrentProjectId();
                const result: LoadProjectResult =
                    currentId === null
                        ? { kind: 'not-found' }
                        : await store.loadProject(currentId);
                if (cancelled) {
                    db?.close();
                    return;
                }
                if (result.kind === 'loaded') {
                    open(store, result);
                    setRestoreNotice(restoreNoticeFor(result));
                } else if (result.kind === 'not-found') {
                    open(store, emptyProject(null));
                } else {
                    setFailure({ reason: 'unreadable', store });
                }
            } catch (error) {
                console.error('Restoring the project failed', error);
                if (!cancelled) {
                    setFailure({ reason: 'error', store });
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [loadAttempt]);

    // Autosave: hand every change to the saver (it debounces, skips
    // unchanged states and serializes writes).
    useEffect(() => {
        if (session === null || session.saver === null) {
            return;
        }
        session.saver.update({
            document: {
                id: session.projectId,
                name: session.name,
                deviceId: session.deviceId,
                createdAt: session.createdAt,
                assetIds: photos.map((photo) => photo.asset.id),
                placements,
                seenAssetIds: [...seenAssetIds].sort(),
            },
            assets: photos.map((photo) => photo.asset),
            retainedAssets,
        });

        // Ask the browser not to evict our data under storage pressure,
        // once there is something worth keeping. Denial is not an error:
        // data is still saved, just evictable; the UI shows a hint.
        const storage = navigator.storage as StorageManager | undefined;
        if (
            photos.length > 0 &&
            !persistRequestedRef.current &&
            typeof storage?.persist === 'function'
        ) {
            persistRequestedRef.current = true;
            void (async () => {
                try {
                    const granted =
                        (await storage.persisted()) ||
                        (await storage.persist());
                    setIsStoragePersisted(granted);
                } catch {
                    setIsStoragePersisted(false);
                }
            })();
        }
    }, [session, photos, placements, seenAssetIds, retainedAssets]);

    // Write pending changes when the tab is hidden or closed, and warn
    // before closing while changes are still unsaved.
    const saver = session?.saver ?? null;
    useEffect(() => {
        if (saver === null) {
            return;
        }
        const flush = () => void saver.flush();
        const handleVisibility = () => {
            if (document.visibilityState === 'hidden') {
                flush();
            }
        };
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (saver.hasUnsavedChanges()) {
                flush();
                event.preventDefault();
                // Required by some browsers to show the prompt.
                event.returnValue = '';
            }
        };
        document.addEventListener('visibilitychange', handleVisibility);
        window.addEventListener('pagehide', flush);
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibility);
            window.removeEventListener('pagehide', flush);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [saver]);

    /**
     * Saves the current project before leaving it. Returns a failure when
     * leaving would lose work (unless the caller explicitly discards it).
     */
    const prepareToLeave = useCallback(
        async (
            discardUnsavedChanges: boolean,
        ): Promise<ProjectActionResult | null> => {
            if (progress !== null || isSwitchingRef.current) {
                return { success: false, reason: 'busy' };
            }
            if (session === null) {
                return { success: false, reason: 'failed' };
            }
            const isSaved =
                session.saver === null
                    ? photos.length === 0
                    : await session.saver.flush();
            if (!isSaved && !discardUnsavedChanges) {
                return { success: false, reason: 'unsaved-changes' };
            }
            return null;
        },
        [progress, session, photos.length],
    );

    /** Final check after an await: blocks if uploads or edits started. */
    const prepareToStay = useCallback(
        async (
            discardUnsavedChanges: boolean,
        ): Promise<ProjectActionResult | null> => {
            if (isProcessingRef.current) {
                return { success: false, reason: 'busy' };
            }
            const current = activeSaverRef.current;
            if (current !== null && !discardUnsavedChanges) {
                const isSaved = await current.flush();
                if (!isSaved) {
                    return { success: false, reason: 'unsaved-changes' };
                }
                if (isProcessingRef.current) {
                    return { success: false, reason: 'busy' };
                }
            }
            return null;
        },
        [],
    );

    const openProject = useCallback<ProjectContextValue['openProject']>(
        async (id, options) => {
            const store = session?.store ?? null;
            if (store === null) {
                return { success: false, reason: 'unavailable' };
            }
            if (id === session?.projectId) {
                return { success: true };
            }
            const blocked = await prepareToLeave(
                options?.discardUnsavedChanges === true,
            );
            if (blocked !== null) {
                return blocked;
            }
            isSwitchingRef.current = true;
            try {
                const result = await store.loadProject(id);
                if (result.kind === 'not-found') {
                    return { success: false, reason: 'not-found' };
                }
                if (result.kind !== 'loaded') {
                    return { success: false, reason: 'unreadable' };
                }
                // The user may have edited or started uploading while the
                // project loaded: re-check right before switching (no await
                // between this check and open()).
                const recheck = await prepareToStay(
                    options?.discardUnsavedChanges === true,
                );
                if (recheck !== null) {
                    return recheck;
                }
                open(store, result);
                setRestoreNotice(restoreNoticeFor(result));
                store.setCurrentProjectId(id).catch((error: unknown) => {
                    console.error('Could not remember the open project', error);
                });
                return { success: true };
            } catch (error) {
                console.error('Opening the project failed', error);
                return { success: false, reason: 'failed' };
            } finally {
                isSwitchingRef.current = false;
            }
        },
        [session, prepareToLeave, prepareToStay, open],
    );

    const startNewProject = useCallback<ProjectContextValue['startNewProject']>(
        async (options) => {
            if (session === null) {
                return { success: false, reason: 'failed' };
            }
            const blocked = await prepareToLeave(
                options?.discardUnsavedChanges === true,
            );
            if (blocked !== null) {
                return blocked;
            }
            const recheck = await prepareToStay(
                options?.discardUnsavedChanges === true,
            );
            if (recheck !== null) {
                return recheck;
            }
            // Saved by autosave right away, which also makes it the project
            // restored on the next visit.
            open(session.store, emptyProject(session.deviceId));
            setRestoreNotice(null);
            return { success: true };
        },
        [session, prepareToLeave, prepareToStay, open],
    );

    const deleteProject = useCallback<ProjectContextValue['deleteProject']>(
        async (id) => {
            const store = session?.store ?? null;
            if (store === null) {
                return { success: false, reason: 'unavailable' };
            }
            if (id === session?.projectId) {
                return { success: false, reason: 'is-current' };
            }
            try {
                await store.deleteProject(id);
                return { success: true };
            } catch (error) {
                console.error('Deleting the project failed', error);
                return { success: false, reason: 'failed' };
            }
        },
        [session],
    );

    const listProjects = useCallback(async () => {
        const store = session?.store ?? null;
        return store === null ? [] : store.listProjects();
    }, [session]);

    const setDeviceId = useCallback((deviceId: string) => {
        setSession((current) =>
            current === null || current.deviceId === deviceId
                ? current
                : { ...current, deviceId },
        );
    }, []);

    const retrySave = useCallback(() => saver?.retry(), [saver]);
    const dismissRestoreNotice = useCallback(() => setRestoreNotice(null), []);

    // Always built (placeholders before restore) so render decisions below
    // depend on `session`, not on this memoized value.
    const value = useMemo<ProjectContextValue>(
        () => ({
            projectId: session?.projectId ?? '',
            projectName: session?.name ?? '',
            deviceId: session?.deviceId ?? null,
            setDeviceId,
            saveStatus,
            isStoragePersisted,
            retrySave,
            restoreNotice,
            dismissRestoreNotice,
            listProjects,
            openProject,
            startNewProject,
            deleteProject,
        }),
        [
            session,
            setDeviceId,
            saveStatus,
            isStoragePersisted,
            retrySave,
            restoreNotice,
            dismissRestoreNotice,
            listProjects,
            openProject,
            startNewProject,
            deleteProject,
        ],
    );

    if (failure !== null) {
        return (
            <main className="relative flex min-h-dvh items-center justify-center p-4">
                <ForestBackdrop />
                <div role="alert" className="w-full max-w-xl">
                    <PixelPanel title="Your saved project could not be opened">
                        <div className="space-y-4">
                            <p>
                                {failure.reason === 'unreadable'
                                    ? 'It may have been saved by a newer version of this app, or the saved data is damaged.'
                                    : 'The browser could not read the saved data.'}{' '}
                                Nothing has been deleted.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Button
                                    variant="primary"
                                    onClick={() => {
                                        failure.store?.close();
                                        setFailure(null);
                                        setLoadAttempt((n) => n + 1);
                                    }}
                                >
                                    Try again
                                </Button>
                                <Button
                                    onClick={() =>
                                        open(failure.store, emptyProject(null))
                                    }
                                >
                                    Start a new project (keeps the saved one)
                                </Button>
                            </div>
                        </div>
                    </PixelPanel>
                </div>
            </main>
        );
    }

    if (session === null) {
        // Same label as the HTML shell (index.html), so nothing changes on
        // screen between the two.
        return <LoadingScreen label="Opening Dreamboard…" />;
    }

    return <ProjectContext value={value}>{props.children}</ProjectContext>;
}

function emptyProject(deviceId: string | null): ProjectToOpen {
    const now = Date.now();
    return {
        revision: null,
        orphanAssetIds: [],
        assets: [],
        document: {
            id: createId(),
            name: `Vision board · ${new Date(now).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
            })}`,
            deviceId,
            createdAt: now,
            assetIds: [],
            placements: [],
            seenAssetIds: [],
        },
    };
}

function restoreNoticeFor(
    result: Extract<LoadProjectResult, { kind: 'loaded' }>,
): string | null {
    if (result.unreadableAssets > 0) {
        return result.unreadableAssets === 1
            ? '1 photo could not be restored and was left out.'
            : `${result.unreadableAssets} photos could not be restored and were left out.`;
    }
    if (result.droppedPlacements > 0) {
        return 'Some photo positions could not be restored.';
    }
    return null;
}
