import { describe, expect, it, vi } from 'vitest';
import { createImageProcessor } from './processImage';
import type { NativeDecodeResult } from './types';

const heicFile = { name: 'IMG_0001.HEIC', size: 2000 } as File;
const jpegFile = { name: 'photo.jpg', size: 2000 } as File;
const thumbnail = { size: 10 } as Blob;

const decoded: NativeDecodeResult = {
    success: true,
    width: 3024,
    height: 4032,
    thumbnail,
    workingCopy: { blob: { size: 5000 } as Blob, width: 1200, height: 1600 },
};
const unreadable: NativeDecodeResult = {
    success: false,
    reason: 'unreadable-image',
};

function setup(options: {
    native: (source: Blob) => NativeDecodeResult;
    isHeif?: boolean;
}) {
    const dependencies = {
        decodeNatively: vi.fn(async (source: Blob) => options.native(source)),
        looksLikeHeif: vi.fn(async () => options.isHeif ?? true),
    };
    return { dependencies, process: createImageProcessor(dependencies) };
}

describe('createImageProcessor', () => {
    it('uses the original file when the browser decodes it natively', async () => {
        const { dependencies, process } = setup({ native: () => decoded });

        await expect(process(heicFile)).resolves.toEqual({
            ...decoded,
            renderSource: heicFile,
        });
        expect(dependencies.decodeNatively).toHaveBeenCalledOnce();
        expect(dependencies.looksLikeHeif).not.toHaveBeenCalled();
    });

    it('explains that the browser cannot open an undecodable HEIF file', async () => {
        const { process } = setup({ native: () => unreadable });

        await expect(process(heicFile)).resolves.toEqual({
            success: false,
            reason: 'heic-unsupported',
        });
    });

    it('reports other unreadable files as unreadable', async () => {
        const { process } = setup({ native: () => unreadable, isHeif: false });

        await expect(process(jpegFile)).resolves.toEqual(unreadable);
    });

    it.each([
        'image-too-large',
        'thumbnail-failed',
        'working-copy-failed',
    ] as const)(
        'keeps a native %s failure without inspecting the file',
        async (reason) => {
            const { dependencies, process } = setup({
                native: () => ({ success: false, reason }),
            });

            await expect(process(heicFile)).resolves.toEqual({
                success: false,
                reason,
            });
            expect(dependencies.looksLikeHeif).not.toHaveBeenCalled();
        },
    );
});
