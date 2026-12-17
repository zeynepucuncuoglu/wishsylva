import { Link } from 'react-router';
import LegalPageLayout from '../features/legal/LegalPageLayout';
import { isPlaceholder, SITE_INFO } from '../features/legal/siteInfo';
import {
    MIT_PACKAGES,
    PIXELIFY_SANS,
    type ThirdPartyNotice,
} from '../features/legal/thirdPartyNotices';

function NoticeItem(props: { readonly notice: ThirdPartyNotice }) {
    const { notice } = props;
    return (
        <li>
            <h3>
                {notice.name} {notice.version}
            </h3>
            {notice.copyright.map((line) => (
                <p key={line} className="mt-1! text-sm wrap-anywhere">
                    {line}
                </p>
            ))}
            <p className="mt-1! text-sm">
                {notice.license} ·{' '}
                <a href={notice.licenseFile}>
                    Full license text
                    <span className="sr-only"> for {notice.name}</span>
                </a>{' '}
                ·{' '}
                <a href={notice.homepage} target="_blank" rel="noreferrer">
                    Project website
                    <span className="sr-only"> of {notice.name}</span>
                </a>
            </p>
        </li>
    );
}

export default function LicensesPage() {
    const source = SITE_INFO.sourceCodeUrl;
    return (
        <LegalPageLayout title="Licenses and credits">
            <h2>Wishsylva</h2>
            <p>
                Wishsylva&apos;s source code is available under the{' '}
                {SITE_INFO.projectLicense}.{' '}
                <a href={SITE_INFO.projectLicenseFile}>
                    Full license text
                    <span className="sr-only"> for Wishsylva</span>
                </a>
            </p>
            <p className="wrap-anywhere">
                Source code:{' '}
                {isPlaceholder(source) ? (
                    source
                ) : (
                    <a href={source} target="_blank" rel="noreferrer">
                        {source}
                    </a>
                )}
            </p>

            <h2>Artwork</h2>
            <p>
                The pixel icons, frames and decorations were created for
                Wishsylva. Forest background:{' '}
                {SITE_INFO.backgroundArtworkCredit}.{' '}
                <a href={SITE_INFO.artworkTermsFile}>
                    Artwork terms
                    <span className="sr-only"> for the forest background</span>
                </a>
            </p>

            <h2>Font</h2>
            <ul className="list-none! pl-0!">
                <NoticeItem notice={PIXELIFY_SANS} />
            </ul>

            <h2>Open-source software</h2>
            <p>
                Wishsylva includes the following software, each under the MIT
                License. The copyright notices are listed below; each full
                license text is linked.
            </p>
            <ul className="list-none! pl-0!">
                {MIT_PACKAGES.map((notice) => (
                    <NoticeItem key={notice.name} notice={notice} />
                ))}
            </ul>

            <p>
                See also the <Link to="/privacy">privacy policy</Link>.
            </p>
        </LegalPageLayout>
    );
}
