import { useCallback, useEffect, useId, useState } from 'react';
import Button from '../../components/ui/Button';
import { usePhotos } from '../photos/usePhotos';
import type { ProjectActionResult } from './projectContext';
import type { ProjectSummary } from './projectRepository';
import { useProject } from './useProject';

/**
 * Current project, "start new project" and the list of saved projects.
 * Starting or opening a project never deletes the current one; deleting a
 * saved project always asks for confirmation.
 */
interface ProjectManagerProps {
    /** Called after another project was opened or a new one started. */
    readonly onSwitched?: () => void;
}

export default function ProjectManager(props: ProjectManagerProps) {
    const project = useProject();
    const { photos, progress } = usePhotos();
    const headingId = useId();
    const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [isWorking, setIsWorking] = useState(false);

    const { listProjects, projectId } = project;
    const refresh = useCallback(async () => {
        try {
            setProjects(await listProjects());
        } catch (error) {
            console.error('Listing projects failed', error);
            setMessage('Saved projects could not be listed.');
        }
    }, [listProjects]);

    // Reload the list whenever the open project changes.
    useEffect(() => {
        let cancelled = false;
        listProjects().then(
            (list) => {
                if (!cancelled) setProjects(list);
            },
            (error: unknown) => {
                console.error('Listing projects failed', error);
            },
        );
        return () => {
            cancelled = true;
        };
    }, [listProjects, projectId]);

    /** Runs a switch, asking before unsaved changes would be lost. */
    const runSwitch = async (
        action: (discard: boolean) => Promise<ProjectActionResult>,
    ) => {
        setIsWorking(true);
        setMessage(null);
        try {
            let result = await action(false);
            if (!result.success && result.reason === 'unsaved-changes') {
                const confirmed = window.confirm(
                    'Your latest changes to the current project could not be saved. If you continue, those changes will be lost. Continue anyway?',
                );
                if (!confirmed) {
                    return;
                }
                result = await action(true);
            }
            if (result.success) {
                props.onSwitched?.();
            } else {
                setMessage(describeFailure(result.reason));
            }
        } finally {
            setIsWorking(false);
        }
    };

    const handleDelete = async (summary: ProjectSummary) => {
        const confirmed = window.confirm(
            `Delete "${summary.name}" and its ${summary.photoCount} photo(s) from this device? This cannot be undone.`,
        );
        if (!confirmed) {
            return;
        }
        setIsWorking(true);
        setMessage(null);
        const result = await project.deleteProject(summary.id);
        if (!result.success) {
            setMessage(describeFailure(result.reason));
        }
        await refresh();
        setIsWorking(false);
    };

    const isEmpty = photos.length === 0;
    const disabled = isWorking || progress !== null;
    const others = (projects ?? []).filter((p) => p.id !== projectId);

    // Rendered inside the "Saved projects" dialog, which provides the h2.
    return (
        <div className="space-y-5">
            <section aria-labelledby={headingId} className="space-y-3">
                <h3 id={headingId} className="font-pixel text-lg">
                    Current project
                </h3>
                <p className="pixel-frame-quiet pixel-frame-sm px-2 py-1">
                    {project.projectName}
                    <span className="block text-sm text-mist">
                        {photos.length} photo(s)
                    </span>
                </p>
                <Button
                    icon="plus"
                    disabled={disabled || isEmpty}
                    title={
                        isEmpty
                            ? 'The current project is already empty'
                            : undefined
                    }
                    onClick={() =>
                        void runSwitch((discard) =>
                            project.startNewProject({
                                discardUnsavedChanges: discard,
                            }),
                        )
                    }
                >
                    Start new project
                </Button>
                <p className="text-sm text-mist">
                    The current project stays saved and can be reopened below.
                </p>
            </section>

            {message !== null && (
                <p role="alert" className="text-ember">
                    {message}
                </p>
            )}

            <section className="space-y-3" aria-label="Other saved projects">
                <h3 className="font-pixel text-lg">Other saved projects</h3>
                {projects !== null && others.length === 0 && (
                    <p className="text-mist">No other saved projects yet.</p>
                )}
                {others.length > 0 && (
                    <ul className="space-y-3">
                        {others.map((summary) => (
                            <li
                                key={summary.id}
                                className="pixel-frame-quiet pixel-frame-sm flex flex-wrap items-center gap-2 p-2"
                            >
                                <span className="min-w-40 flex-1">
                                    {summary.name}
                                    <span className="block text-sm text-mist">
                                        {summary.readable
                                            ? `${summary.photoCount} photo(s) · saved ${new Date(summary.updatedAt).toLocaleString()}`
                                            : 'Cannot be opened by this version of the app'}
                                    </span>
                                </span>
                                <Button
                                    size="sm"
                                    disabled={disabled || !summary.readable}
                                    aria-label={`Open ${summary.name}`}
                                    onClick={() =>
                                        void runSwitch((discard) =>
                                            project.openProject(summary.id, {
                                                discardUnsavedChanges: discard,
                                            }),
                                        )
                                    }
                                >
                                    Open
                                </Button>
                                <Button
                                    size="sm"
                                    variant="danger"
                                    icon="trash"
                                    disabled={disabled}
                                    aria-label={`Delete ${summary.name}`}
                                    onClick={() => void handleDelete(summary)}
                                >
                                    Delete
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

function describeFailure(
    reason: Extract<ProjectActionResult, { success: false }>['reason'],
): string {
    switch (reason) {
        case 'busy':
            return 'Please wait until your photos finish processing.';
        case 'unsaved-changes':
            return 'The current project has unsaved changes.';
        case 'not-found':
            return 'That project no longer exists (it may have been deleted in another tab).';
        case 'unreadable':
            return 'That project cannot be opened: it is damaged or was saved by a newer version of this app.';
        case 'is-current':
            return 'The open project cannot be deleted. Open or start another project first.';
        case 'unavailable':
            return 'Saved projects are unavailable because this browser cannot store data.';
        case 'failed':
            return 'Something went wrong. Please try again.';
    }
}
