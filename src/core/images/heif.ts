/**
 * HEIF/HEIC detection without decoding. When the browser cannot decode a
 * file natively, this tells a HEIC photo (supported only where the browser
 * decodes HEIC itself) apart from a damaged or unknown file, so the user
 * gets an actionable message.
 */

const HEIF_MIME_TYPES = new Set([
    'image/heic',
    'image/heif',
    'image/heic-sequence',
    'image/heif-sequence',
]);

const HEIF_EXTENSIONS = ['.heic', '.heif'];

/**
 * ISO-BMFF major brands used by HEIF/HEIC files. `mif1`/`msf1` are generic
 * HEIF brands; some of those files (e.g. AV1-coded) may still be undecodable.
 */
const HEIF_BRANDS = new Set([
    'heic',
    'heix',
    'heim',
    'heis',
    'hevc',
    'hevx',
    'hevm',
    'hevs',
    'mif1',
    'msf1',
]);

/** Number of leading bytes `hasHeifSignature` needs. */
export const HEIF_SIGNATURE_LENGTH = 12;

/** True when the MIME type or file extension says HEIF/HEIC. */
export function isHeifByNameOrType(name: string, type: string): boolean {
    if (HEIF_MIME_TYPES.has(type.toLowerCase())) {
        return true;
    }
    const lowerName = name.toLowerCase();
    return HEIF_EXTENSIONS.some((extension) => lowerName.endsWith(extension));
}

/**
 * True when the bytes start with an ISO-BMFF `ftyp` box whose major brand is
 * a HEIF brand. Catches HEIC files with a wrong extension or empty MIME type.
 */
export function hasHeifSignature(header: Uint8Array): boolean {
    if (header.length < HEIF_SIGNATURE_LENGTH) {
        return false;
    }
    return (
        readAscii(header, 4, 8) === 'ftyp' &&
        HEIF_BRANDS.has(readAscii(header, 8, 12))
    );
}

function readAscii(bytes: Uint8Array, start: number, end: number): string {
    return String.fromCharCode(...bytes.subarray(start, end));
}
