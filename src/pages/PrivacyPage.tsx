import { Link } from 'react-router';
import LegalPageLayout from '../features/legal/LegalPageLayout';
import { HOSTING, SITE_INFO } from '../features/legal/siteInfo';

/**
 * Privacy policy. Keep it in step with the implementation: what is stored
 * (core/persistence/records.ts), where (features/persistence/database.ts),
 * and the absence of network requests, cookies and analytics.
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
                    Wishsylva runs entirely in your web browser. Your photos are
                    processed on your device and are never uploaded to us or to
                    anyone else.
                </li>
                <li>
                    Your projects are saved only in this browser on this device.
                    There are no accounts and no cloud storage.
                </li>
                <li>
                    Wishsylva uses no cookies, no analytics, no advertising and
                    no tracking.
                </li>
            </ul>

            <h2>Who is responsible</h2>
            <p>
                Wishsylva is developed, and this website is operated, by{' '}
                {SITE_INFO.developerName}, the public pseudonym of an individual
                developer based in {SITE_INFO.operatorLocation}.{' '}
                {SITE_INFO.developerName} is not a company or other legal
                entity. Operator identification:{' '}
                {SITE_INFO.operatorIdentification}. For privacy questions or
                support, contact {SITE_INFO.contactEmail}.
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
                this website. This storage stays on your device. It contains:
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
                removes them. You can delete a project under &ldquo;Saved
                projects&rdquo;. To remove everything, clear this website&apos;s
                data in your browser settings.
            </p>
            <p>Your browser may also delete saved projects without asking:</p>
            <ul>
                <li>when your device is running out of storage space;</li>
                <li>
                    in Safari, after about seven days without visiting Wishsylva
                    (not when it is added to the iPhone or iPad home screen);
                </li>
                <li>
                    when you close a private or incognito window, or if storage
                    is not available there at all.
                </li>
            </ul>
            <p>
                Wishsylva asks your browser to keep its data persistently, which
                makes deletion under low storage less likely. Your browser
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
                menu sends it to the app or person you pick; from then on, that
                app&apos;s own terms and privacy policy apply. Wishsylva does
                not receive a copy.
            </p>

            <h2>Hosting</h2>
            <p>
                The website is delivered by {HOSTING.provider}. As with any
                website, when your browser downloads Wishsylva&apos;s files, the
                hosting provider processes technical information needed to
                deliver them and to protect the service from abuse, such as your
                IP address, browser type, the address requested and the time.
                This never includes your photos or projects, which stay on your
                device. See{' '}
                <a
                    href={HOSTING.privacyPolicyUrl}
                    target="_blank"
                    rel="noreferrer"
                >
                    Cloudflare&apos;s privacy policy
                </a>
                .
            </p>
            <p>
                All of Wishsylva&apos;s files, including its font, come from
                this website; no other services are contacted.
            </p>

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
