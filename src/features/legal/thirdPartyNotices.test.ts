import { describe, expect, it } from 'vitest';
import artworkTerms from '../../../ARTWORK-TERMS.md?raw';
import projectLicense from '../../../LICENSE?raw';
import lockfile from '../../../package-lock.json';
import { SITE_INFO } from './siteInfo';
import { MIT_PACKAGES, PIXELIFY_SANS } from './thirdPartyNotices';

const shippedFiles = import.meta.glob<string>('/public/legal/*.txt', {
    query: '?raw',
    import: 'default',
    eager: true,
});
const packageLicenses = import.meta.glob<string>(
    '/node_modules/{react,react-dom,scheduler,react-reconciler,react-router,konva,react-konva,its-fine,tailwindcss}/LICENSE*',
    { query: '?raw', import: 'default', eager: true },
);
const fontLicense = import.meta.glob<string>(
    '/src/assets/fonts/PixelifySans-OFL.txt',
    { query: '?raw', import: 'default', eager: true },
);

const lockedPackages = lockfile.packages as Record<
    string,
    { version?: string; license?: string } | undefined
>;

describe('third-party notices', () => {
    it.each(MIT_PACKAGES)(
        '$packageName matches the locked package and its license file',
        (notice) => {
            const locked = lockedPackages[`node_modules/${notice.packageName}`];
            expect(locked?.version).toBe(notice.version);
            expect(locked?.license).toBe(notice.license);

            const shipped = shippedFiles[`/public${notice.licenseFile}`];
            const original = Object.entries(packageLicenses).find(([path]) =>
                path.startsWith(`/node_modules/${notice.packageName}/`),
            )?.[1];
            expect(shipped).toBeDefined();
            expect(shipped).toBe(original);
            for (const line of notice.copyright) {
                expect(shipped).toContain(line);
            }
        },
    );

    it('ships every license file that is listed, and nothing else', () => {
        const listed = [
            ...[...MIT_PACKAGES, PIXELIFY_SANS].map(
                (notice) => notice.licenseFile,
            ),
            SITE_INFO.projectLicenseFile,
            SITE_INFO.artworkTermsFile,
        ].map((file) => `/public${file}`);
        expect(Object.keys(shippedFiles).sort()).toEqual(listed.sort());
    });

    it("ships Wishsylva's own license as an unmodified copy of LICENSE", () => {
        const shipped = shippedFiles[`/public${SITE_INFO.projectLicenseFile}`];
        expect(shipped).toBeDefined();
        expect(shipped).toBe(projectLicense);
        expect(shipped).toContain('GNU GENERAL PUBLIC LICENSE');
        expect(shipped).toContain('Version 3, 29 June 2007');
    });

    it('ships the artwork terms as an unmodified copy of ARTWORK-TERMS.md', () => {
        const shipped = shippedFiles[`/public${SITE_INFO.artworkTermsFile}`];
        expect(shipped).toBeDefined();
        expect(shipped).toBe(artworkTerms);
        expect(shipped).toContain('# Forest background artwork: terms');
    });

    it('ships the Pixelify Sans license as kept next to the font', () => {
        expect(shippedFiles[`/public${PIXELIFY_SANS.licenseFile}`]).toBe(
            fontLicense['/src/assets/fonts/PixelifySans-OFL.txt'],
        );
    });
});
