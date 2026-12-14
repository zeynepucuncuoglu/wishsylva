import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PhotoAsset } from '../../core/images/types';
import { WorkingCopyImageCache } from './WorkingCopyImageCache';

/** Minimal stand-in for HTMLImageElement in the Node test environment. */
class FakeImage {
    static instances: FakeImage[] = [];
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    decoding = '';
    src = '';
    constructor() {
        FakeImage.instances.push(this);
    }
    removeAttribute(name: string) {
        if (name === 'src') this.src = '';
    }
}

function asset(id: string, blob = new Blob([id])): PhotoAsset {
    return {
        id,
        file: blob as File,
        width: 10,
        height: 10,
        thumbnail: blob,
        renderSource: blob,
        workingCopy: { blob, width: 10, height: 10 },
    };
}

let urlCounter = 0;

beforeEach(() => {
    FakeImage.instances = [];
    vi.stubGlobal('Image', FakeImage);
    vi.spyOn(URL, 'createObjectURL').mockImplementation(
        () => `blob:${++urlCounter}`,
    );
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('WorkingCopyImageCache', () => {
    it('loads each asset once and exposes it after load', () => {
        const cache = new WorkingCopyImageCache();
        const a = asset('a');
        cache.sync([a]);
        cache.sync([a]);

        expect(FakeImage.instances).toHaveLength(1);
        expect(cache.get('a')).toBeUndefined();

        FakeImage.instances[0].onload?.();
        expect(cache.get('a')).toBe(FakeImage.instances[0]);
    });

    it('notifies subscribers and bumps the version on load', () => {
        const cache = new WorkingCopyImageCache();
        const listener = vi.fn();
        cache.subscribe(listener);
        cache.sync([asset('a')]);
        const before = cache.getVersion();

        FakeImage.instances[0].onload?.();
        expect(listener).toHaveBeenCalled();
        expect(cache.getVersion()).toBeGreaterThan(before);
    });

    it('releases images and object URLs of removed assets', () => {
        const cache = new WorkingCopyImageCache();
        const b = asset('b');
        cache.sync([asset('a'), b]);
        const [imageA] = FakeImage.instances;
        imageA.onload?.();

        cache.sync([b]);
        expect(cache.get('a')).toBeUndefined();
        expect(imageA.src).toBe('');
        expect(imageA.onload).toBeNull();
        expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    });

    it('ignores a late load event from a released image', () => {
        const cache = new WorkingCopyImageCache();
        cache.sync([asset('a')]);
        const [stale] = FakeImage.instances;
        const onload = stale.onload;
        cache.sync([]);
        onload?.();
        expect(cache.get('a')).toBeUndefined();
    });

    it('reloads an asset whose working copy blob changed', () => {
        const cache = new WorkingCopyImageCache();
        cache.sync([asset('a')]);
        cache.sync([asset('a', new Blob(['new']))]);
        expect(FakeImage.instances).toHaveLength(2);
        expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    });

    it('reports failed loads', () => {
        const cache = new WorkingCopyImageCache();
        cache.sync([asset('a')]);
        FakeImage.instances[0].onerror?.();
        expect(cache.get('a')).toBeUndefined();
        expect(cache.hasFailed('a')).toBe(true);
    });

    it('releases everything on dispose and can be re-synced', () => {
        const cache = new WorkingCopyImageCache();
        const a = asset('a');
        cache.sync([a]);
        cache.dispose();
        expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);

        cache.sync([a]);
        expect(FakeImage.instances).toHaveLength(2);
    });
});
