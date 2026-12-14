import { describe, expect, it } from 'vitest';
import { createId } from './createId';

const UUID_V4 =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('createId', () => {
    it('returns a v4 UUID using the default crypto source', () => {
        expect(createId()).toMatch(UUID_V4);
    });

    it('returns different ids on consecutive calls', () => {
        expect(createId()).not.toBe(createId());
    });

    it('uses randomUUID when it is available', () => {
        const id = createId({
            getRandomValues: (array) => array,
            randomUUID: () => 'from-random-uuid',
        });
        expect(id).toBe('from-random-uuid');
    });

    it('falls back to getRandomValues when randomUUID is unavailable', () => {
        const id = createId({
            getRandomValues: (array) => array.fill(0xff),
        });
        expect(id).toMatch(UUID_V4);
        expect(id).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff');
    });
});
