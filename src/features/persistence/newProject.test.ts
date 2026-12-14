import { describe, expect, it } from 'vitest';
import {
    parseProjectRecord,
    toProjectRecord,
} from '../../core/persistence/records';
import { createNewProject } from './newProject';

describe('createNewProject', () => {
    it('starts without a device, so the user must choose one', () => {
        expect(createNewProject().document.deviceId).toBeNull();
    });

    it('takes no device from anywhere (no parameter to pass one)', () => {
        // Regression: "Start new project" used to copy the open project's
        // device. The factory only accepts a timestamp.
        expect(createNewProject.length).toBe(0);
        expect(createNewProject(1).document.deviceId).toBeNull();
    });

    it('is empty and unsaved, with a fresh id each time', () => {
        const a = createNewProject(1_000);
        const b = createNewProject(1_000);
        expect(a.document.id).not.toBe(b.document.id);
        expect(a.revision).toBeNull();
        expect(a.assets).toEqual([]);
        expect(a.orphanAssetIds).toEqual([]);
        expect(a.document.assetIds).toEqual([]);
        expect(a.document.placements).toEqual([]);
        expect(a.document.seenAssetIds).toEqual([]);
        expect(a.document.createdAt).toBe(1_000);
    });

    it('stores and restores "no device" as null', () => {
        const record = toProjectRecord(createNewProject(1).document, 5, 1);
        const parsed = parseProjectRecord(JSON.parse(JSON.stringify(record)));
        expect(parsed.kind === 'ok' && parsed.record.deviceId).toBeNull();
    });
});
