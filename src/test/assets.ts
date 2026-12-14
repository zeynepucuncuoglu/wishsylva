import type { PhotoAsset } from '../core/images/types';

/**
 * Test photo. `shape` controls blob sharing like processImage does:
 * - 'native-small': render source = file, working copy = render source
 * - 'native-large': render source = file, separate working copy
 * - 'converted': separate render source and working copy (as saved by
 *   earlier versions that converted HEIC)
 */
export function testAsset(
    id: string,
    shape: 'native-small' | 'native-large' | 'converted' = 'native-small',
): PhotoAsset {
    const file = new File([`file-${id}`], `${id}.jpg`, { type: 'image/jpeg' });
    const renderSource =
        shape === 'converted'
            ? new Blob([`render-${id}`], { type: 'image/jpeg' })
            : file;
    const workingBlob =
        shape === 'native-small'
            ? renderSource
            : new Blob([`working-${id}`], { type: 'image/jpeg' });
    return {
        id,
        file,
        width: 400,
        height: 300,
        thumbnail: new Blob([`thumb-${id}`], { type: 'image/jpeg' }),
        renderSource,
        workingCopy: { blob: workingBlob, width: 400, height: 300 },
    };
}
