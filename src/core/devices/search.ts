import type { DeviceBrandGroup } from './registry';
import type { DeviceProfile } from './types';

/** Lowercase letters and digits only, so "S25 Ultra" matches "s25ultra". */
function compact(text: string): string {
    return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Resolution words: digits, optionally with an "x" between sides, at
 * least three characters ("1080", "1080x2400"). Shorter numbers such as
 * the "9" in "Pixel 9" match model names only, not resolution digits.
 */
const RESOLUTION_WORD = /^[0-9]{3,}(x[0-9]*)?$|^x[0-9]{3,}$/;

function matches(
    device: DeviceProfile,
    nameText: string,
    word: string,
): boolean {
    if (nameText.includes(word)) {
        return true;
    }
    const { width, height } = device.resolution;
    return RESOLUTION_WORD.test(word) && `${width}x${height}`.includes(word);
}

/**
 * Devices matching a free-text query, across brands. Every word of the
 * query must appear in the brand or model name, ignoring case, spaces and
 * punctuation ("15 pro", "pixel9", "s25 ultra"), or in the resolution
 * ("1080x2400", "2400"). An empty query matches everything.
 */
export function searchDevices(
    groups: readonly DeviceBrandGroup[],
    query: string,
): DeviceBrandGroup[] {
    const words = query
        .toLowerCase()
        .replace(/(\d)\s*[x×]\s*(\d)/g, '$1x$2')
        .split(/\s+/)
        .map(compact)
        .filter(Boolean);
    return groups
        .map((group) => ({
            ...group,
            devices: group.devices.filter((device) => {
                const nameText = compact(`${group.name} ${device.displayName}`);
                return words.every((word) => matches(device, nameText, word));
            }),
        }))
        .filter((group) => group.devices.length > 0);
}
