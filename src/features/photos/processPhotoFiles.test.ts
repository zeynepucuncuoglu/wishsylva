import { describe, expect, it, vi } from 'vitest';
import {
    MAX_FILE_SIZE_BYTES,
    MAX_PHOTO_COUNT,
} from '../../core/images/constants';
import { processPhotoFiles } from './processPhotoFiles';
import type { ImageProcessor, ImageProcessResult } from './types';

/** The pipeline only reads name and size, so a lightweight fake is enough. */
function fakeFile(name: string, size = 1000): File {
    return { name, size } as File;
}

const thumbnail = { size: 10 } as Blob;

const renderSource = { size: 1000 } as Blob;
const workingCopy = { blob: renderSource, width: 400, height: 300 };

const succeed: ImageProcessor = async () => ({
    success: true,
    width: 400,
    height: 300,
    thumbnail,
    workingCopy,
    renderSource,
});

function sequentialIds(): () => string {
    let next = 0;
    return () => `id-${++next}`;
}

describe('processPhotoFiles', () => {
    it('accepts valid files in selection order with generated ids', async () => {
        const report = await processPhotoFiles({
            files: [fakeFile('a.jpg'), fakeFile('b.jpg')],
            currentCount: 0,
            processImage: succeed,
            createId: sequentialIds(),
        });

        expect(report.kind).toBe('processed');
        if (report.kind !== 'processed') return;
        expect(report.accepted.map((asset) => asset.id)).toEqual([
            'id-1',
            'id-2',
        ]);
        expect(report.accepted.map((asset) => asset.file.name)).toEqual([
            'a.jpg',
            'b.jpg',
        ]);
        expect(report.accepted[0]).toMatchObject({
            width: 400,
            height: 300,
            thumbnail,
            workingCopy,
            renderSource,
        });
        expect(report.rejected).toEqual([]);
    });

    it('refuses the whole selection when it exceeds the photo limit', async () => {
        const processImage = vi.fn(succeed);
        const report = await processPhotoFiles({
            files: [fakeFile('a.jpg'), fakeFile('b.jpg'), fakeFile('c.jpg')],
            currentCount: MAX_PHOTO_COUNT - 2,
            processImage,
            createId: sequentialIds(),
        });

        expect(report).toEqual({
            kind: 'limit-exceeded',
            selected: 3,
            remaining: 2,
        });
        expect(processImage).not.toHaveBeenCalled();
    });

    it('rejects empty and oversized files without decoding them', async () => {
        const processImage = vi.fn(succeed);
        const report = await processPhotoFiles({
            files: [
                fakeFile('empty.jpg', 0),
                fakeFile('huge.jpg', MAX_FILE_SIZE_BYTES + 1),
                fakeFile('ok.jpg'),
            ],
            currentCount: 0,
            processImage,
            createId: sequentialIds(),
        });

        expect(processImage).toHaveBeenCalledTimes(1);
        expect(report).toEqual({
            kind: 'processed',
            accepted: [expect.objectContaining({ id: 'id-1' })],
            rejected: [
                { fileName: 'empty.jpg', reason: 'empty-file' },
                { fileName: 'huge.jpg', reason: 'file-too-large' },
            ],
        });
    });

    it('keeps accepting other files when one fails to decode', async () => {
        const processImage: ImageProcessor = async (file) =>
            file.name === 'broken.heic'
                ? { success: false, reason: 'unreadable-image' }
                : succeed(file);

        const report = await processPhotoFiles({
            files: [
                fakeFile('a.jpg'),
                fakeFile('broken.heic'),
                fakeFile('b.jpg'),
            ],
            currentCount: 0,
            processImage,
            createId: sequentialIds(),
        });

        if (report.kind !== 'processed') throw new Error('unexpected kind');
        expect(report.accepted.map((asset) => asset.file.name)).toEqual([
            'a.jpg',
            'b.jpg',
        ]);
        expect(report.rejected).toEqual([
            { fileName: 'broken.heic', reason: 'unreadable-image' },
        ]);
    });

    it('decodes files one at a time', async () => {
        let inFlight = 0;
        let maxInFlight = 0;
        const processImage: ImageProcessor = async (file) => {
            inFlight++;
            maxInFlight = Math.max(maxInFlight, inFlight);
            await new Promise((resolve) => setTimeout(resolve, 1));
            inFlight--;
            return succeed(file);
        };

        await processPhotoFiles({
            files: [fakeFile('a.jpg'), fakeFile('b.jpg'), fakeFile('c.jpg')],
            currentCount: 0,
            processImage,
            createId: sequentialIds(),
        });

        expect(maxInFlight).toBe(1);
    });

    it('reports progress after every file and each acceptance immediately', async () => {
        const events: string[] = [];
        const processImage: ImageProcessor = async (file) =>
            file.name === 'bad.jpg'
                ? ({
                      success: false,
                      reason: 'unreadable-image',
                  } satisfies ImageProcessResult)
                : succeed(file);

        await processPhotoFiles({
            files: [fakeFile('a.jpg'), fakeFile('bad.jpg')],
            currentCount: 0,
            processImage,
            createId: sequentialIds(),
            onAccepted: (asset) => events.push(`accepted ${asset.id}`),
            onProgress: ({ completed, total }) =>
                events.push(`progress ${completed}/${total}`),
        });

        expect(events).toEqual([
            'accepted id-1',
            'progress 1/2',
            'progress 2/2',
        ]);
    });

    it('propagates unexpected processor exceptions', async () => {
        const processImage: ImageProcessor = async () => {
            throw new Error('bug');
        };

        await expect(
            processPhotoFiles({
                files: [fakeFile('a.jpg')],
                currentCount: 0,
                processImage,
                createId: sequentialIds(),
            }),
        ).rejects.toThrow('bug');
    });
});
