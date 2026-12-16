import type { ReactNode } from 'react';
import { Link } from 'react-router';
import LegalPageLayout from '../features/legal/LegalPageLayout';
import {
    AUTHORITIES,
    EMAIL_PROVIDER,
    HOSTING,
    SITE_INFO,
} from '../features/legal/siteInfo';

function ExternalLink({
    href,
    children,
}: {
    href: string;
    children: ReactNode;
}) {
    return (
        <a href={href} target="_blank" rel="noreferrer">
            {children}
        </a>
    );
}

/**
 * Privacy policy. Keep it in step with the implementation: what is stored
 * (core/persistence/records.ts), where (features/persistence/database.ts),
 * and the absence of network requests, cookies and analytics. Legal and
 * provider statements are sourced in RELEASE_CHECKLIST.md; values marked
 * TO BE PROVIDED are unresolved and must not be presented as settled.
 */
export default function PrivacyPage() {
    return (
        <LegalPageLayout title="Privacy policy">
            <p className="text-mist">
                Effective date: {SITE_INFO.privacyEffectiveDate}
            </p>

            <h2>1. About Wishsylva</h2>
            <p>
                Wishsylva is a free, browser-based vision board and wallpaper
                maker. It is a small, independent hobby project developed and
                run by {SITE_INFO.developerName}, the public name of an
                individual developer based in {SITE_INFO.operatorLocation}, not
                a company. Operator identification:{' '}
                {SITE_INFO.operatorIdentification}.
            </p>

            <h2>2. Photos and projects</h2>
            <p>
                Your browser processes your photos on your device. Wishsylva
                does not upload your photos or projects to any server. Exported
                wallpapers are created on your device and contain only the
                image, not the information stored in your original photos (such
                as the location). If you share a wallpaper, it goes to the app
                or person you choose, under their terms.
            </p>

            <h2>3. Storage and deletion</h2>
            <p>
                Wishsylva saves your projects in this browser&apos;s storage
                (IndexedDB) on your device: your original photos, including
                their file names and any information your camera stored in them
                (such as the date and location), smaller copies for editing, and
                your project layouts. Wishsylva does not encrypt this data.
                Wishsylva does not provide the developer with access to this
                data, but anyone who can use this browser profile can open it,
                and device or browser backups may include it.
            </p>
            <p>
                Deleting a project under &ldquo;Saved projects&rdquo; deletes it
                and its photos. A photo you remove from a project is deleted the
                next time the project is opened. Clearing this website&apos;s
                data in your browser deletes everything. Browser storage is not
                permanent: your browser may delete saved data without asking,
                for example when storage is low, when a private window is
                closed, or after a period without use. Export the wallpapers you
                want to keep.
            </p>

            <h2>4. Cookies and analytics</h2>
            <p>
                Wishsylva sets no cookies, uses no analytics, advertising or
                tracking, and loads its files only from this website.
            </p>

            <h2>5. Service providers (Cloudflare and Gmail)</h2>
            <p>
                <strong>Hosting:</strong> {HOSTING.provider} hosts the website.
                When you visit, Cloudflare automatically processes technical
                connection data, such as your IP address, browser type and the
                pages requested, to deliver the site and protect it from abuse.
                It does not receive your photos or projects. See{' '}
                <ExternalLink href={HOSTING.privacyPolicyUrl}>
                    Cloudflare&apos;s privacy policy
                </ExternalLink>
                .
            </p>
            <p>
                <strong>Email:</strong> {EMAIL_PROVIDER.provider} provides the
                mailbox {SITE_INFO.contactEmail}. If you email us, we receive
                the address, name, message and attachments you send. They are
                used only to reply and to handle your request, kept only as long
                as necessary for that and to meet applicable legal obligations,
                and then deleted. Google processes them under{' '}
                <ExternalLink href={EMAIL_PROVIDER.privacyPolicyUrl}>
                    Google&apos;s privacy policy
                </ExternalLink>
                .
            </p>
            <p>
                <strong>Other countries:</strong> both providers may process
                this data outside Türkiye and your own country, including in the
                United States. Each provider describes its own international
                transfer arrangements (see{' '}
                <ExternalLink href={EMAIL_PROVIDER.transferFrameworksUrl}>
                    Google&apos;s transfer frameworks
                </ExternalLink>{' '}
                and Cloudflare&apos;s privacy policy). Basis for transfers under
                KVKK Article 9: {SITE_INFO.transferMechanism}.
            </p>
            <p>
                <strong>Legal bases</strong> (KVKK Article 5 and, where it
                applies, GDPR Article 6):
            </p>
            <ul>
                <li>
                    replying to emails: legitimate interest in answering
                    messages you choose to send (KVKK 5(2)(f); GDPR 6(1)(f));
                </li>
                <li>
                    requests about your data: the legal obligation to answer
                    them (KVKK 5(2)(ç) and Article 13; GDPR 6(1)(c));
                </li>
                <li>
                    hosting: legitimate interest in providing and protecting the
                    website (KVKK 5(2)(f); GDPR 6(1)(f)).
                </li>
            </ul>
            <p>
                Sending an email is optional. There is no automated
                decision-making or profiling.
            </p>

            <h2>6. Your privacy rights</h2>
            <p>
                Under KVKK Article 11, you can ask whether your personal data is
                processed and for information about it, its purpose and who
                received it in Türkiye or abroad; ask for it to be corrected,
                erased or destroyed (under Article 7) and for recipients to be
                told; object to a result against you produced solely by
                automated analysis; and claim compensation for unlawful
                processing. Where the GDPR or UK GDPR applies, you also have the
                rights of access, rectification, erasure, restriction,
                portability and objection (Articles 15 to 22).
            </p>
            <p>
                Email requests to {SITE_INFO.contactEmail}. Under KVKK, requests
                are answered within 30 days, free of charge unless extra costs
                arise (fees are set by the Personal Data Protection Board).
                Under the GDPR, they are answered within one month, extendable
                by two months for complex or numerous requests. Data stored only
                in your browser is under your control (see section 3).
            </p>
            <p>
                If you are not satisfied with the answer, you can complain to
                the{' '}
                <ExternalLink href={AUTHORITIES.kvkkBoardUrl}>
                    Personal Data Protection Board
                </ExternalLink>{' '}
                in Türkiye (within 30 days of the answer, and no later than 60
                days after your request), to a{' '}
                <ExternalLink href={AUTHORITIES.edpbMembersUrl}>
                    data protection authority
                </ExternalLink>{' '}
                in the EU or EEA, or, in the UK, to the Information Commission.
            </p>

            <h2>7. Changes to this policy</h2>
            <p>
                If Wishsylva changes how it handles information, this page and
                its effective date will be updated.
            </p>

            <h2>8. Contact</h2>
            <p>
                Privacy questions, data requests and support:{' '}
                {SITE_INFO.developerName}, {SITE_INFO.contactEmail}.
            </p>

            <p>
                See also the <Link to="/licenses">licenses and credits</Link>.
            </p>
        </LegalPageLayout>
    );
}
