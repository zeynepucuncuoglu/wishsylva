import { createId } from '../../core/ids/createId';
import type { PhotoAsset } from '../../core/images/types';
import type { ProjectDocument } from '../../core/persistence/records';

/** A project about to be opened in this tab: restored or new. */
export interface ProjectToOpen {
    readonly document: ProjectDocument;
    readonly assets: readonly PhotoAsset[];
    /** Null for a project that has never been saved. */
    readonly revision: number | null;
    readonly orphanAssetIds: readonly string[];
}

/**
 * A new, empty project. It has no device: the user must choose one
 * explicitly, so nothing is carried over from the previous project and
 * there is no default device.
 */
export function createNewProject(now: number = Date.now()): ProjectToOpen {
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
            deviceId: null,
            createdAt: now,
            assetIds: [],
            placements: [],
            seenAssetIds: [],
        },
    };
}
