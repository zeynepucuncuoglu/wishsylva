/**
 * Operator and publication details shown on the privacy and license
 * pages. Values still marked `TO BE PROVIDED` must be filled in before
 * release; RELEASE_CHECKLIST.md checks the build for the marker.
 */
export const PLACEHOLDER = 'TO BE PROVIDED';

export const SITE_INFO = {
    /** Person or organization responsible for the website. */
    operatorName: `[${PLACEHOLDER}: operator name]`,
    /** How people can contact the operator about privacy. */
    contactEmail: `[${PLACEHOLDER}: contact email]`,
    /** Country whose law the operator is subject to, if relevant. */
    operatorLocation: `[${PLACEHOLDER}: operator country]`,
    /** Date the privacy policy takes effect, e.g. "1 February 2027". */
    privacyEffectiveDate: `[${PLACEHOLDER}: effective date]`,
    /** Public source code repository. */
    sourceCodeUrl: `[${PLACEHOLDER}: source code URL]`,
    /** Wishsylva's own license (the LICENSE file). */
    projectLicense: 'GNU General Public License, version 3 only (GPL-3.0-only)',
    /** Unmodified copy of LICENSE, served with the app (checked by a test). */
    projectLicenseFile: '/legal/GPL-3.0.txt',
    /** Origin and license of the forest background artwork. */
    // Kept separate from the source code license until its terms are
    // approved. Do not claim exclusive copyright in it.
    backgroundArtworkCredit: `an AI-generated image created using ChatGPT. No exclusive copyright is claimed in it, and no guarantee is given that it is free of third-party rights. It is not covered by the source code license; its terms are [${PLACEHOLDER}: artwork license terms]`,
} as const;

/** Hosting provider named in the privacy policy. */
export const HOSTING = {
    provider: 'Cloudflare, Inc. (Cloudflare Pages)',
    privacyPolicyUrl: 'https://www.cloudflare.com/privacypolicy/',
} as const;

export function isPlaceholder(value: string): boolean {
    return value.includes(PLACEHOLDER);
}
