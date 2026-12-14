import type { DeviceProfile } from './types';

/** Screen width divided by screen height, in physical pixels. */
export function getScreenAspectRatio(profile: DeviceProfile): number {
    return profile.resolution.width / profile.resolution.height;
}

/**
 * Device body width divided by height, derived so that the normalized
 * screen rectangle has exactly the screen's aspect ratio:
 *
 *   (screenRect.width * frameW) / (screenRect.height * frameH) = screenAspect
 *   => frameW / frameH = screenAspect * screenRect.height / screenRect.width
 */
export function getFrameAspectRatio(profile: DeviceProfile): number {
    const { screenRect } = profile.frame;
    return (
        (getScreenAspectRatio(profile) * screenRect.height) / screenRect.width
    );
}
