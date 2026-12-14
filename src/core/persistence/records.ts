/**
 * Stored shapes of a project and its photos (IndexedDB records), and the
 * conversions between them and the in-memory model.
 *
 * Rules:
 * - Every record carries `schemaVersion`. Records written by a NEWER app
 *   version are reported as unsupported and never overwritten.
 * - Stored data is untrusted (older versions, manual edits, partial
 *   browser bugs): everything is validated when read.
 * - Binary data is never duplicated: when a derived blob IS another blob
 *   (render source = original file, working copy = render source), the
 *   record stores null and the reference is restored on load.
 * - Object URLs and decoded images are never stored.
 */
import type { PhotoAsset } from '../images/types';
import { FULL_CROP, isValidCrop } from '../placements/crop';
import type { CropRect, Placement } from '../placements/types';

export const CURRENT_SCHEMA_VERSION = 1;

/** Everything about a project except photo binaries. */
export interface ProjectDocument {
    readonly id: string;
    readonly name: string;
    /** Null until a device is chosen. */
    readonly deviceId: string | null;
    /** Epoch milliseconds. */
    readonly createdAt: number;
    /** Photo library order. */
    readonly assetIds: readonly string[];
    /** Bottom to top. */
    readonly placements: readonly Placement[];
    /** Assets that were auto-placed once (see BoardState.seenAssetIds). */
    readonly seenAssetIds: readonly string[];
}

export interface ProjectRecord extends ProjectDocument {
    readonly schemaVersion: number;
    /** Epoch milliseconds of the last save. */
    readonly updatedAt: number;
    /**
     * Incremented by every save. A save only succeeds if the stored revision
     * is the one the saver last saw (optimistic concurrency between tabs).
     */
    readonly revision: number;
}

export interface AssetRecord {
    readonly schemaVersion: number;
    readonly id: string;
    readonly projectId: string;
    readonly file: Blob;
    readonly fileName: string;
    readonly width: number;
    readonly height: number;
    readonly thumbnail: Blob;
    /** Null: the render source is `file` itself. */
    readonly renderSource: Blob | null;
    readonly workingCopy: {
        /** Null: the working copy is the render source itself. */
        readonly blob: Blob | null;
        readonly width: number;
        readonly height: number;
    };
}

export type ProjectParseResult =
    | {
          readonly kind: 'ok';
          readonly record: ProjectRecord;
          /** Invalid placements that were left out. */
          readonly droppedPlacements: number;
      }
    | { readonly kind: 'unsupported-version'; readonly schemaVersion: number }
    | { readonly kind: 'corrupt' };

export function toProjectRecord(
    document: ProjectDocument,
    revision: number,
    updatedAt: number,
): ProjectRecord {
    return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        id: document.id,
        name: document.name,
        deviceId: document.deviceId,
        createdAt: document.createdAt,
        assetIds: [...document.assetIds],
        placements: document.placements.map((p) => ({
            id: p.id,
            assetId: p.assetId,
            centerX: p.centerX,
            centerY: p.centerY,
            width: p.width,
            rotation: p.rotation,
            crop: {
                x: p.crop.x,
                y: p.crop.y,
                width: p.crop.width,
                height: p.crop.height,
            },
        })),
        seenAssetIds: [...document.seenAssetIds],
        updatedAt,
        revision,
    };
}

/** Validates a stored project record (and migrates older versions). */
export function parseProjectRecord(value: unknown): ProjectParseResult {
    if (!isObject(value)) {
        return { kind: 'corrupt' };
    }
    const version = value.schemaVersion;
    if (typeof version !== 'number' || !Number.isInteger(version)) {
        return { kind: 'corrupt' };
    }
    if (version > CURRENT_SCHEMA_VERSION) {
        return { kind: 'unsupported-version', schemaVersion: version };
    }
    // Version 1 is the first stored version; future migrations go here,
    // upgrading `value` step by step to CURRENT_SCHEMA_VERSION.
    if (version < 1) {
        return { kind: 'corrupt' };
    }

    if (
        !isString(value.id) ||
        !isString(value.name) ||
        !(value.deviceId === null || isString(value.deviceId)) ||
        !isFiniteNumber(value.createdAt) ||
        !isFiniteNumber(value.updatedAt) ||
        !isNonNegativeInteger(value.revision) ||
        !isStringArray(value.assetIds) ||
        !isStringArray(value.seenAssetIds) ||
        !Array.isArray(value.placements)
    ) {
        return { kind: 'corrupt' };
    }

    const assetIds = [...new Set(value.assetIds)];
    const knownAssets = new Set(assetIds);
    const placementIds = new Set<string>();
    const placements: Placement[] = [];
    for (const raw of value.placements) {
        const placement = parsePlacement(raw);
        if (
            placement === null ||
            placementIds.has(placement.id) ||
            !knownAssets.has(placement.assetId)
        ) {
            continue;
        }
        placementIds.add(placement.id);
        placements.push(placement);
    }

    return {
        kind: 'ok',
        droppedPlacements: value.placements.length - placements.length,
        record: {
            schemaVersion: CURRENT_SCHEMA_VERSION,
            id: value.id,
            name: value.name,
            deviceId: value.deviceId,
            createdAt: value.createdAt,
            updatedAt: value.updatedAt,
            revision: value.revision,
            assetIds,
            placements,
            seenAssetIds: value.seenAssetIds.filter((id) =>
                knownAssets.has(id),
            ),
        },
    };
}

export function toAssetRecord(
    asset: PhotoAsset,
    projectId: string,
): AssetRecord {
    const renderSourceIsFile = asset.renderSource === asset.file;
    const workingCopyIsRenderSource =
        asset.workingCopy.blob === asset.renderSource;
    return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        id: asset.id,
        projectId,
        file: asset.file,
        fileName: asset.file.name,
        width: asset.width,
        height: asset.height,
        thumbnail: asset.thumbnail,
        renderSource: renderSourceIsFile ? null : asset.renderSource,
        workingCopy: {
            blob: workingCopyIsRenderSource ? null : asset.workingCopy.blob,
            width: asset.workingCopy.width,
            height: asset.workingCopy.height,
        },
    };
}

/**
 * Restores a photo from its stored record. Returns null for records that
 * are unreadable or belong to a newer app version.
 */
export function parseAssetRecord(
    value: unknown,
    projectId: string,
): PhotoAsset | null {
    if (!isObject(value) || value.schemaVersion !== CURRENT_SCHEMA_VERSION) {
        return null;
    }
    const workingCopy = value.workingCopy;
    if (
        !isString(value.id) ||
        value.projectId !== projectId ||
        !(value.file instanceof Blob) ||
        typeof value.fileName !== 'string' ||
        !isPositiveInteger(value.width) ||
        !isPositiveInteger(value.height) ||
        !(value.thumbnail instanceof Blob) ||
        !(value.renderSource === null || value.renderSource instanceof Blob) ||
        !isObject(workingCopy) ||
        !(workingCopy.blob === null || workingCopy.blob instanceof Blob) ||
        !isPositiveInteger(workingCopy.width) ||
        !isPositiveInteger(workingCopy.height)
    ) {
        return null;
    }

    // Browsers return stored Files as File; wrap a plain Blob defensively.
    const file =
        value.file instanceof File
            ? value.file
            : new File([value.file], value.fileName, { type: value.file.type });
    const renderSource = value.renderSource ?? file;
    return {
        id: value.id,
        file,
        width: value.width,
        height: value.height,
        thumbnail: value.thumbnail,
        renderSource,
        workingCopy: {
            blob: workingCopy.blob ?? renderSource,
            width: workingCopy.width,
            height: workingCopy.height,
        },
    };
}

function parsePlacement(value: unknown): Placement | null {
    if (
        !isObject(value) ||
        !isString(value.id) ||
        !isString(value.assetId) ||
        !isFiniteNumber(value.centerX) ||
        !isFiniteNumber(value.centerY) ||
        !isFiniteNumber(value.width) ||
        value.width <= 0 ||
        !isFiniteNumber(value.rotation)
    ) {
        return null;
    }
    const crop = value.crop === undefined ? FULL_CROP : parseCrop(value.crop);
    if (crop === null) {
        return null;
    }
    return {
        id: value.id,
        assetId: value.assetId,
        centerX: value.centerX,
        centerY: value.centerY,
        width: value.width,
        rotation: value.rotation,
        crop,
    };
}

function parseCrop(value: unknown): CropRect | null {
    if (
        !isObject(value) ||
        !isFiniteNumber(value.x) ||
        !isFiniteNumber(value.y) ||
        !isFiniteNumber(value.width) ||
        !isFiniteNumber(value.height)
    ) {
        return null;
    }
    const crop = {
        x: value.x,
        y: value.y,
        width: value.width,
        height: value.height,
    };
    return isValidCrop(crop) ? crop : null;
}

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isString(value: unknown): value is string {
    return typeof value === 'string' && value.length > 0;
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every(isString);
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

function isPositiveInteger(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) >= 0;
}
