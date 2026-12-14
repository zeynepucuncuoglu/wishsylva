/**
 * Minimal subset of the Web Crypto API needed to generate ids.
 * `randomUUID` is optional because browsers only expose it in secure
 * contexts (HTTPS or localhost). Opening the dev server from a phone over
 * the LAN (http://192.168.x.x) is NOT a secure context.
 */
export interface RandomSource {
    getRandomValues(array: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer>;
    randomUUID?: () => string;
}

/** Returns a random RFC 4122 version 4 UUID string. */
export function createId(source: RandomSource = globalThis.crypto): string {
    if (typeof source.randomUUID === 'function') {
        return source.randomUUID();
    }

    // getRandomValues is available in insecure contexts as well.
    const bytes = source.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant

    const hex = Array.from(bytes, (byte) =>
        byte.toString(16).padStart(2, '0'),
    ).join('');

    return [
        hex.slice(0, 8),
        hex.slice(8, 12),
        hex.slice(12, 16),
        hex.slice(16, 20),
        hex.slice(20),
    ].join('-');
}
