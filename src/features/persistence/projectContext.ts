import { createContext } from 'react';
import type { SaveStatus } from './ProjectSaver';
import type { ProjectSummary } from './projectRepository';

export type PersistenceStatus =
    | SaveStatus
    /** IndexedDB cannot be used (e.g. some private modes): nothing is kept. */
    | { readonly kind: 'unavailable' };

export type ProjectActionResult =
    | { readonly success: true }
    | {
          readonly success: false;
          readonly reason:
              /** Photos are still being processed. */
              | 'busy'
              /** The current project has changes that could not be saved. */
              | 'unsaved-changes'
              | 'not-found'
              /** Damaged, or saved by a newer version of the app. */
              | 'unreadable'
              | 'is-current'
              | 'unavailable'
              | 'failed';
      };

export interface ProjectContextValue {
    readonly projectId: string;
    readonly projectName: string;
    /** Null until a device is chosen for this project. */
    readonly deviceId: string | null;
    readonly setDeviceId: (deviceId: string) => void;
    readonly saveStatus: PersistenceStatus;
    /**
     * Whether the browser promised not to evict saved data under storage
     * pressure (null: not asked yet / unsupported).
     */
    readonly isStoragePersisted: boolean | null;
    readonly retrySave: () => void;
    /** Shown once after a restore that could not recover everything. */
    readonly restoreNotice: string | null;
    readonly dismissRestoreNotice: () => void;
    /** Saved projects, most recently changed first. */
    readonly listProjects: () => Promise<ProjectSummary[]>;
    /**
     * Switches to a saved project. The current project is saved first;
     * fails with 'unsaved-changes' if that is impossible, unless
     * `discardUnsavedChanges` is set.
     */
    readonly openProject: (
        id: string,
        options?: { readonly discardUnsavedChanges?: boolean },
    ) => Promise<ProjectActionResult>;
    /**
     * Starts an empty project. The current project stays saved and can be
     * reopened; same unsaved-changes rule as openProject.
     */
    readonly startNewProject: (options?: {
        readonly discardUnsavedChanges?: boolean;
    }) => Promise<ProjectActionResult>;
    /** Permanently deletes a saved project other than the current one. */
    readonly deleteProject: (id: string) => Promise<ProjectActionResult>;
}

export const ProjectContext = createContext<ProjectContextValue | null>(null);
