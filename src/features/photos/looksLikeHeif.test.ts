import { describe, expect, it } from 'vitest';
import { looksLikeHeif } from './looksLikeHeif';

function fileWithBytes(name: string, type: string, bytes: number[]): File {
    return new File([Uint8Array.from(bytes)], name, { type });
}

const HEIC_HEADER = [
    0,
    0,
    0,
    0x18,
    ...Array.from('ftypheic', (char) => char.charCodeAt(0)),
];
const JPEG_HEADER = [
    0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1,
];

describe('looksLikeHeif', () => {
    it('detects HEIC by extension without reading bytes', async () => {
        const file = fileWithBytes('IMG_0001.HEIC', '', JPEG_HEADER);
        await expect(looksLikeHeif(file)).resolves.toBe(true);
    });

    it('detects HEIC content behind a wrong extension', async () => {
        const file = fileWithBytes('photo.jpg', 'image/jpeg', HEIC_HEADER);
        await expect(looksLikeHeif(file)).resolves.toBe(true);
    });

    it('rejects a real JPEG', async () => {
        const file = fileWithBytes('photo.jpg', 'image/jpeg', JPEG_HEADER);
        await expect(looksLikeHeif(file)).resolves.toBe(false);
    });
});
