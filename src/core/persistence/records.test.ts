import { describe, expect, it } from 'vitest';
import { testAsset } from '../../test/assets';
import { FULL_CROP } from '../placements/crop';
import {
    CURRENT_SCHEMA_VERSION,
    parseAssetRecord,
    parseProjectRecord,
    toAssetRecord,
    toProjectRecord,
    type ProjectDocument,
} from './records';

const document: ProjectDocument = {
    id: 'project-1',
    name: 'Board',
    deviceId: 'iphone-12',
    createdAt: 1000,
    assetIds: ['a', 'b'],
    placements: [
        {
            id: 'p1',
            assetId: 'a',
            centerX: 0.5,
            centerY: 1,
            width: 0.4,
            rotation: 12,
            crop: { x: 0.1, y: 0, width: 0.5, height: 1 },
        },
    ],
    seenAssetIds: ['a', 'b'],
};

describe('project records', () => {
    it('round-trips a project document', () => {
        const record = toProjectRecord(document, 3, 2000);
        expect(record.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
        const parsed = parseProjectRecord(structuredClone(record));
        expect(parsed).toEqual({ kind: 'ok', droppedPlacements: 0, record });
    });

    it('round-trips a custom device id unchanged', () => {
        const record = toProjectRecord(
            { ...document, deviceId: 'custom-1080x2400' },
            1,
            0,
        );
        const parsed = parseProjectRecord(structuredClone(record));
        expect(parsed.kind === 'ok' && parsed.record.deviceId).toBe(
            'custom-1080x2400',
        );
    });

    it('reports records from a newer app version as unsupported', () => {
        const record = {
            ...toProjectRecord(document, 1, 2000),
            schemaVersion: CURRENT_SCHEMA_VERSION + 1,
        };
        expect(parseProjectRecord(record)).toEqual({
            kind: 'unsupported-version',
            schemaVersion: CURRENT_SCHEMA_VERSION + 1,
        });
    });

    it.each([
        null,
        'text',
        { schemaVersion: 1 },
        { ...toProjectRecord(document, 1, 0), revision: -1 },
        { ...toProjectRecord(document, 1, 0), assetIds: 'a' },
        { ...toProjectRecord(document, 1, 0), schemaVersion: 0 },
    ])('reports damaged records as corrupt (%#)', (value) => {
        expect(parseProjectRecord(value)).toEqual({ kind: 'corrupt' });
    });

    it('drops invalid, duplicate and orphaned placements but keeps the rest', () => {
        const good = document.placements[0];
        const record = {
            ...toProjectRecord(document, 1, 0),
            placements: [
                good,
                { ...good, id: 'bad-width', width: 0 },
                {
                    ...good,
                    id: 'bad-crop',
                    crop: { x: 0.9, y: 0, width: 0.5, height: 1 },
                },
                { ...good }, // duplicate id
                { ...good, id: 'orphan', assetId: 'zzz' },
            ],
        };
        const parsed = parseProjectRecord(record);
        expect(parsed.kind).toBe('ok');
        if (parsed.kind === 'ok') {
            expect(parsed.record.placements).toEqual([good]);
            expect(parsed.droppedPlacements).toBe(4);
        }
    });

    it('defaults a missing crop to the full photo', () => {
        const { crop: _crop, ...withoutCrop } = document.placements[0];
        void _crop;
        const parsed = parseProjectRecord({
            ...toProjectRecord(document, 1, 0),
            placements: [withoutCrop],
        });
        expect(
            parsed.kind === 'ok' && parsed.record.placements[0].crop,
        ).toEqual(FULL_CROP);
    });
});

describe('asset records', () => {
    it('stores a shared blob once and restores the same references', () => {
        const asset = testAsset('a', 'native-small');
        const record = toAssetRecord(asset, 'project-1');
        expect(record.renderSource).toBeNull();
        expect(record.workingCopy.blob).toBeNull();

        const restored = parseAssetRecord(record, 'project-1');
        expect(restored).not.toBeNull();
        expect(restored?.renderSource).toBe(restored?.file);
        expect(restored?.workingCopy.blob).toBe(restored?.renderSource);
    });

    it('stores separate blobs when they differ', () => {
        const asset = testAsset('a', 'converted');
        const record = toAssetRecord(asset, 'project-1');
        expect(record.renderSource).toBe(asset.renderSource);
        expect(record.workingCopy.blob).toBe(asset.workingCopy.blob);
        const restored = parseAssetRecord(record, 'project-1');
        expect(restored?.renderSource).toBe(asset.renderSource);
        expect(restored?.workingCopy.blob).toBe(asset.workingCopy.blob);
    });

    it('keeps the working copy separate from a native render source', () => {
        const asset = testAsset('a', 'native-large');
        const record = toAssetRecord(asset, 'project-1');
        expect(record.renderSource).toBeNull();
        expect(record.workingCopy.blob).toBe(asset.workingCopy.blob);
    });

    it('re-wraps a stored Blob as a File with the original name', () => {
        const record = {
            ...toAssetRecord(testAsset('a'), 'project-1'),
            file: new Blob(['x'], { type: 'image/png' }),
        };
        const restored = parseAssetRecord(record, 'project-1');
        expect(restored?.file).toBeInstanceOf(File);
        expect(restored?.file.name).toBe('a.jpg');
        expect(restored?.file.type).toBe('image/png');
    });

    it('rejects damaged records, other projects and newer versions', () => {
        const record = toAssetRecord(testAsset('a'), 'project-1');
        expect(parseAssetRecord(record, 'other')).toBeNull();
        expect(
            parseAssetRecord({ ...record, width: 0 }, 'project-1'),
        ).toBeNull();
        expect(
            parseAssetRecord({ ...record, thumbnail: 'x' }, 'project-1'),
        ).toBeNull();
        expect(
            parseAssetRecord(
                { ...record, schemaVersion: CURRENT_SCHEMA_VERSION + 1 },
                'project-1',
            ),
        ).toBeNull();
    });
});
