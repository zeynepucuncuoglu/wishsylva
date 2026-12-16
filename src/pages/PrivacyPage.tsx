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
 * TO BE PROVIDED await legal review.
 */
export default function PrivacyPage() {
    return (
        <LegalPageLayout title="Privacy policy">
            <p className="text-mist">
                Effective date: {SITE_INFO.privacyEffectiveDate}
            </p>

            <h2>Summary</h2>
            <ul>
                <li>
                    Wishsylva runs in your web browser. Your photos are
                    processed on your device, and Wishsylva does not upload them
                    anywhere. They leave your device only if you choose to share
                    a wallpaper you made.
                </li>
                <li>
                    Your projects are saved only in this browser on this device.
                    There are no accounts and no cloud storage.
                </li>
                <li>
                    Wishsylva sets no cookies and uses no analytics, no
                    advertising and no tracking.
                </li>
                <li>
                    The operator receives personal data only if you send an
                    email. The hosting provider processes technical connection
                    data, as described below.
                </li>
            </ul>

            <h2>Who is responsible</h2>
            <p>
                Wishsylva is developed, and this website is operated, by{' '}
                {SITE_INFO.developerName}, the public pseudonym of an individual
                developer based in {SITE_INFO.operatorLocation}.{' '}
                {SITE_INFO.developerName} is not a company or other legal
                entity. Operator identification:{' '}
                {SITE_INFO.operatorIdentification}. For privacy questions,
                requests about your data or support, contact{' '}
                {SITE_INFO.contactEmail}.
            </p>

            <h2>Your photos</h2>
            <p>
                When you add photos, your browser reads, resizes and displays
                them on your device. Making a wallpaper also happens on your
                device. Wishsylva has no server that receives photos, and the
                app makes no network requests with your photos or project data.
            </p>

            <h2>What is stored on your device</h2>
            <p>
                So that your work is still there when you come back, Wishsylva
                saves it in your browser&apos;s built-in storage (IndexedDB) for
                this website. Wishsylva does not send it anywhere, and the
                operator cannot see or access it. Anyone who can use this
                browser profile on this device can open it, and it may be
                included in backups you make of your device or browser. It
                contains:
            </p>
            <ul>
                <li>
                    the photos you add, as the original files, including their
                    file names and any information stored inside them by your
                    camera or phone (for example the date taken and, if your
                    camera recorded it, the location);
                </li>
                <li>
                    smaller copies of each photo used for previews and editing;
                </li>
                <li>
                    your projects: their names, the chosen phone model, where
                    each photo is placed, cropped and rotated, and when the
                    project was created and last changed;
                </li>
                <li>which project you had open last.</li>
            </ul>
            <p>
                Undo history is kept only in memory and is gone when you close
                or reload the page.
            </p>

            <h2>How long it is kept, and deleting it</h2>
            <p>
                Saved projects stay until you delete them or your browser
                removes them; Wishsylva itself never deletes them automatically.
                You can delete a project under &ldquo;Saved projects&rdquo;,
                which also deletes all of its photos. A photo you remove from a
                project stays stored while undo can still bring it back, and is
                deleted the next time the project is opened. To remove
                everything, clear this website&apos;s data in your browser
                settings.
            </p>
            <p>Your browser may also delete saved projects without asking:</p>
            <ul>
                <li>when your device is running out of storage space;</li>
                <li>
                    in Safari, after you have used Safari on seven days without
                    interacting with Wishsylva (for example by clicking or
                    tapping in it). According to the Safari team, this is not
                    expected when Wishsylva is added to the iPhone or iPad home
                    screen;
                </li>
                <li>
                    when you close a private or incognito window, or if storage
                    is not available there at all.
                </li>
            </ul>
            <p>
                Wishsylva asks your browser to keep its data persistently, which
                can make deletion under low storage less likely. Your browser
                decides whether to allow this; some may ask you first. Because
                saved projects can be lost, export the wallpapers you want to
                keep.
            </p>

            <h2>Downloading and sharing wallpapers</h2>
            <p>
                Exporting creates a PNG image on your device. It contains only
                the picture itself, not the information stored inside your
                original photos (such as the location). Downloading saves it to
                your device. If you choose to share it, your device&apos;s share
                menu sends it, with a file name that contains only the phone
                model and size, to the app or person you pick; from then on,
                that app&apos;s own terms and privacy policy apply. Wishsylva
                does not receive a copy.
            </p>

            <h2>Hosting</h2>
            <p>
                The website is delivered by {HOSTING.provider}. As with any
                website, when your browser downloads Wishsylva&apos;s files, the
                hosting provider processes technical information needed to
                deliver them and to protect the service from abuse, such as your
                IP address, browser type, the address requested and the time.
                This never includes your photos or projects, which stay on your
                device. This website is set up without the Cloudflare features
                that place cookies on visitors&apos; devices, such as bot
                protection. See{' '}
                <ExternalLink href={HOSTING.privacyPolicyUrl}>
                    Cloudflare&apos;s privacy policy
                </ExternalLink>
                .
            </p>
            <p>
                Wishsylva loads all of its files, including its font, from this
                website and contacts no other service. Links to other websites,
                such as those in this policy, open those sites only when you
                follow them.
            </p>

            <h2>Contacting us by email</h2>
            <p>
                If you email {SITE_INFO.contactEmail}, the operator receives
                your email address, the name shown with it, your message, any
                attachments, and the time it was sent. They are used only to
                reply to you and to handle your request. How long they are kept:{' '}
                {SITE_INFO.emailRetention}.
            </p>
            <p>
                This mailbox is provided by {EMAIL_PROVIDER.provider}, so Google
                also processes these emails, under{' '}
                <ExternalLink href={EMAIL_PROVIDER.privacyPolicyUrl}>
                    Google&apos;s privacy policy
                </ExternalLink>
                .
            </p>

            <h2>Purposes and legal bases</h2>
            <p>
                Personal data is processed only to deliver this website securely
                (hosting) and to answer emails you send. Legal bases under
                Türkiye&apos;s Personal Data Protection Law No. 6698 (KVKK,
                Article 5) and, where it applies, the EU or UK General Data
                Protection Regulation (GDPR, Article 6): {SITE_INFO.legalBases}.
                Apart from the technical connection data that every website
                receives, you do not have to provide any personal data to use
                Wishsylva; sending an email is optional. The operator makes no
                automated decisions about you and does no profiling.
            </p>

            <h2>International transfers</h2>
            <p>
                Cloudflare and Google process data on servers in several
                countries, so hosting data and emails may be processed outside
                Türkiye and outside your own country, including in the United
                States. Cloudflare&apos;s privacy policy states that it
                primarily stores information in the United States and the
                European Economic Area. For data from the EEA, Switzerland and
                the UK, both providers state that they rely on the EU-U.S. Data
                Privacy Framework, its Swiss and UK counterparts, and other
                legal mechanisms (see{' '}
                <ExternalLink href={EMAIL_PROVIDER.transferFrameworksUrl}>
                    Google&apos;s data transfer frameworks
                </ExternalLink>{' '}
                and Cloudflare&apos;s privacy policy). These are the
                providers&apos; own statements. The basis for transfers by the
                operator: {SITE_INFO.transferMechanism}.
            </p>

            <h2>Your rights</h2>
            <p>
                Under KVKK (Article 11), you can ask the operator whether your
                personal data is processed and for information about it; learn
                the purpose of processing and whether it is used for that
                purpose; know the third parties in Türkiye or abroad it is
                transferred to; have incomplete or inaccurate data corrected;
                have it erased or destroyed under the conditions of Article 7;
                have third parties who received it told about a correction or
                erasure; object to a result against you that arises solely from
                automated analysis; and claim compensation for damage caused by
                unlawful processing.
            </p>
            <p>
                Where the GDPR or UK GDPR applies, you also have the rights of
                access, rectification, erasure, restriction of processing, data
                portability and objection, and rights relating to automated
                decision-making (Articles 15 to 22).
            </p>
            <p>
                Data that exists only in your browser is under your control: you
                can delete it yourself, and the operator cannot access it.
            </p>

            <h2>How to make a request</h2>
            <p>
                Send your request to {SITE_INFO.contactEmail}. Under KVKK, the
                operator must answer as soon as possible and within 30 days at
                the latest, free of charge, unless the request involves an
                additional cost, in which case a fee set by the Personal Data
                Protection Board may apply. Under the GDPR, requests are
                answered without undue delay and within one month; for complex
                or numerous requests this may be extended by two further months,
                and you will be told why.
            </p>

            <h2>Complaints to a supervisory authority</h2>
            <ul>
                <li>
                    Türkiye: if your request is refused, the answer is
                    insufficient or you receive no answer in time, you can
                    complain to the{' '}
                    <ExternalLink href={AUTHORITIES.kvkkBoardUrl}>
                        Personal Data Protection Board (KVKK)
                    </ExternalLink>{' '}
                    within 30 days of learning of the answer, and in any case
                    within 60 days of your request. You must first make your
                    request to the operator.
                </li>
                <li>
                    European Union and EEA: you can complain to a data
                    protection authority, in particular in the country where you
                    live or work or where the alleged infringement took place
                    (see the{' '}
                    <ExternalLink href={AUTHORITIES.edpbMembersUrl}>
                        list of national authorities
                    </ExternalLink>
                    ).
                </li>
                <li>
                    United Kingdom: you can complain first to the operator and
                    then to the Information Commission.
                </li>
            </ul>

            <h2>Changes to this policy</h2>
            <p>
                If Wishsylva changes how it handles information, this page will
                be updated and the effective date above changed.
            </p>

            <p>
                See also the <Link to="/licenses">licenses and credits</Link>.
            </p>
        </LegalPageLayout>
    );
}
