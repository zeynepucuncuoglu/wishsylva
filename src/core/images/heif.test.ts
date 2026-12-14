import { describe, expect, it } from 'vitest';
import { hasHeifSignature, isHeifByNameOrType } from './heif';

/** Builds the first bytes of an ISO-BMFF file: size, box type, major brand. */
function header(boxType: string, brand: string): Uint8Array {
    const ascii = `${boxType}${brand}`;
    return Uint8Array.from([
        0,
        0,
        0,
        0x18,
        ...Array.from(ascii, (char) => char.charCodeAt(0)),
    ]);
}

describe('isHeifByNameOrType', () => {
    it.each([
        ['IMG_0001.HEIC', ''],
        ['photo.heic', ''],
        ['photo.heif', ''],
        ['photo', 'image/heic'],
        ['photo', 'image/heif'],
        ['photo', 'image/heic-sequence'],
        ['photo', 'IMAGE/HEIF-SEQUENCE'],
    ])('detects %s (%s)', (name, type) => {
        expect(isHeifByNameOrType(name, type)).toBe(true);
    });

    it.each([
        ['photo.jpg', 'image/jpeg'],
        ['photo.png', ''],
        ['heic.jpg', 'image/jpeg'],
        ['photo.heic.txt', 'text/plain'],
    ])('does not detect %s (%s)', (name, type) => {
        expect(isHeifByNameOrType(name, type)).toBe(false);
    });
});

describe('hasHeifSignature', () => {
    it.each(['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'])(
        'detects the %s brand',
        (brand) => {
            expect(hasHeifSignature(header('ftyp', brand))).toBe(true);
        },
    );

    it('rejects a non-HEIF brand', () => {
        expect(hasHeifSignature(header('ftyp', 'isom'))).toBe(false);
    });

    it('rejects a box that is not ftyp', () => {
        expect(hasHeifSignature(header('moov', 'heic'))).toBe(false);
    });

    it('rejects a JPEG header', () => {
        const jpeg = Uint8Array.from([
            0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1,
        ]);
        expect(hasHeifSignature(jpeg)).toBe(false);
    });

    it('rejects input shorter than the signature', () => {
        expect(hasHeifSignature(header('ftyp', 'heic').subarray(0, 11))).toBe(
            false,
        );
    });
});
