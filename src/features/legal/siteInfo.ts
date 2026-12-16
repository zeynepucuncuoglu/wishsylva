/**
 * Operator and publication details shown on the privacy and license
 * pages. Values still marked `TO BE PROVIDED` must be filled in before
 * release; RELEASE_CHECKLIST.md checks the build for the marker.
 */
export const PLACEHOLDER = 'TO BE PROVIDED';

export const SITE_INFO = {
    /**
     * Legal identification of the operator required by privacy law (KVKK,
     * GDPR), if any, beyond the pseudonym. Unresolved pending legal review:
     * a pseudonym does not by itself satisfy these requirements.
     */
    operatorIdentification: `[${PLACEHOLDER}: legal operator identification, pending legal review]`,
    /**
     * Public pseudonym of the individual developer and operator. Not a
     * registered company or separate legal entity: never present it as one.
     */
    developerName: 'ZezeBuilds',
    /** Public contact for privacy questions and support. */
    contactEmail: 'zezebuilds@gmail.com',
    /** Country whose law the operator is subject to. */
    operatorLocation: 'Türkiye',
    /**
     * Legal bases for answering emails and for hosting, under KVKK Article 5
     * and, where it applies, GDPR Article 6. Unresolved pending legal review.
     */
    legalBases: `[${PLACEHOLDER}: legal bases, pending legal review]`,
    /** How long support emails are kept. Unresolved pending legal review. */
    emailRetention: `[${PLACEHOLDER}: retention period for emails, pending legal review]`,
    /**
     * Mechanism relied on for transfers abroad (KVKK Article 9 and, where it
     * applies, GDPR Chapter V). Unresolved pending legal review.
     */
    transferMechanism: `[${PLACEHOLDER}: transfer mechanism, pending legal review]`,
    /** Date the privacy policy takes effect, e.g. "1 February 2027". */
    privacyEffectiveDate: `[${PLACEHOLDER}: effective date]`,
    /** Public source code repository. */
    sourceCodeUrl: 'https://github.com/zeynepucuncuoglu/wishsylva',
    /** Wishsylva's own license (the LICENSE file). */
    projectLicense: 'GNU General Public License, version 3 only (GPL-3.0-only)',
    /** Unmodified copy of LICENSE, served with the app (checked by a test). */
    projectLicenseFile: '/legal/GPL-3.0.txt',
    /** Unmodified copy of ARTWORK-TERMS.md, served with the app (checked by a test). */
    artworkTermsFile: '/legal/ARTWORK-TERMS.txt',
    /**
     * Origin and terms of the forest background artwork (ARTWORK-TERMS.md).
     * Separate from the source code license. Do not claim exclusive
     * copyright in it.
     */
    backgroundArtworkCredit:
        'an AI-generated image created using ChatGPT. It is not covered by the source code license. It may be used, copied, modified and distributed as part of Wishsylva and works based on it, under separate artwork terms (ARTWORK-TERMS.md). No exclusive copyright is claimed in it, and it is provided without any guarantee that it is free of third-party rights',
} as const;

/** Hosting provider named in the privacy policy. */
export const HOSTING = {
    provider: 'Cloudflare, Inc. (Cloudflare Pages)',
    privacyPolicyUrl: 'https://www.cloudflare.com/privacypolicy/',
} as const;

/** Provider of the contact mailbox named in the privacy policy. */
export const EMAIL_PROVIDER = {
    provider: 'Google (Gmail)',
    privacyPolicyUrl: 'https://policies.google.com/privacy',
    transferFrameworksUrl: 'https://policies.google.com/privacy/frameworks',
} as const;

/** Supervisory authorities named in the privacy policy (see RELEASE_CHECKLIST.md for sources). */
export const AUTHORITIES = {
    kvkkBoardUrl: 'https://www.kvkk.gov.tr/',
    edpbMembersUrl:
        'https://www.edpb.europa.eu/about-edpb/about-edpb/members_en',
} as const;

export function isPlaceholder(value: string): boolean {
    return value.includes(PLACEHOLDER);
}
