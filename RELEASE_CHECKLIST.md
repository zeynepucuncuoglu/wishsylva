# Release checklist

The path from the local release repository to the public launch, in
order. Unchecked items in a phase block the phases after it.

## 1. Decisions (operator)

- [ ] Project licence: GPL-3.0-only, prepared and awaiting final approval.
      Done: `LICENSE` (unmodified text of https://www.gnu.org/licenses/gpl-3.0.txt,
      674 lines), `"license": "GPL-3.0-only"` in package.json and
      package-lock.json, the License section of README.md, `projectLicense`
      in `src/features/legal/siteInfo.ts`, and an identical copy served at
      `/legal/GPL-3.0.txt`, linked from the Licenses page (checked by a
      test). Still needed: the copyright
      holder for the README notice.
- [ ] Forest background (`src/assets/backgrounds/forest-night.webp`):
      documented as an AI-generated image created using ChatGPT, with no
      claim of exclusive copyright and no guarantee that it is free of
      third-party rights (README.md, THIRD_PARTY_NOTICES.md,
      `backgroundArtworkCredit`). It is excluded from the GPL. Still
      needed: approve its terms (replace the "artwork license terms"
      placeholder) and confirm that ChatGPT's terms allow redistribution in
      a public repository and on the website; if not, replace the image.
- [ ] Operator information: fill in every placeholder listed under
      "Remaining placeholders" below.
- [ ] Privacy policy (`src/pages/PrivacyPage.tsx`) reviewed for the
      operator's jurisdiction (for example GDPR information duties if the
      operator or users are in the EU/UK).
- [ ] Name and domain: the product is named Wishsylva (package and
      proposed GitHub repository `wishsylva`). A preliminary availability
      search passed; formal trademark and domain checks are still pending.
      No domain, repository URL or contact email has been chosen yet.
- [ ] Accessibility sign-off: accept for launch that the editor canvas is
      pointer/touch only and its content is not exposed to screen readers
      (documented in README.md). Do not claim full WCAG compliance.

### Remaining placeholders

`grep -rn "TO BE PROVIDED" src README.md THIRD_PARTY_NOTICES.md` lists
them. As of version 1.0.0:

| Where                                   | Value needed                                     |
| --------------------------------------- | ------------------------------------------------ |
| `siteInfo.ts` `operatorName`            | Person or organisation operating the website     |
| `siteInfo.ts` `operatorLocation`        | Operator's country                               |
| `siteInfo.ts` `contactEmail`            | Contact email for privacy questions              |
| `siteInfo.ts` `privacyEffectiveDate`    | Date the privacy policy takes effect             |
| `siteInfo.ts` `sourceCodeUrl`           | Public GitHub repository URL                     |
| `siteInfo.ts` `backgroundArtworkCredit` | Approved terms for the forest background artwork |
| THIRD_PARTY_NOTICES.md, Artwork         | Same artwork terms                               |
| README.md, License                      | Copyright holder                                 |

## 2. Device registry

116 profiles. Every value was compared with an official manufacturer
source on 2026-12-14/15; no value was found to be wrong.

| Profiles                                                                         | Evidence                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Apple, 32                                                                        | Cited Apple Tech Specs pages, read verbatim                                                                                                                                                                                                                                                       |
| Samsung S and A series, Z Flip4–Flip8, 45                                        | Samsung developer Galaxy Emulator Skin pages, read verbatim (main screens)                                                                                                                                                                                                                        |
| Samsung S24, S24+, S24 Ultra, 3                                                  | Samsung UK comparison page, read verbatim                                                                                                                                                                                                                                                         |
| Samsung Galaxy Z Fold7 cover screen, 1                                           | Samsung US Newsroom launch release, read verbatim: "(2520 x 1080, 21:9)". Now the cited source; Samsung's spec pages show it only with JavaScript                                                                                                                                                 |
| Google Pixel, 20                                                                 | Google Pixel tech specs page, read verbatim                                                                                                                                                                                                                                                       |
| POCO F7, X7 Pro, X7, 3                                                           | Official po.co spec pages, read verbatim. Now the cited sources                                                                                                                                                                                                                                   |
| OnePlus 13, 13R, 2                                                               | Cited OnePlus spec pages, read verbatim                                                                                                                                                                                                                                                           |
| Xiaomi 17, 15T Pro, 15T, 15 Ultra, 15; Redmi Note 15, Note 14 Pro 5G, Note 14; 8 | Confirmed by the operator on official Xiaomi spec pages (mi.com, global and UK) on 2026-12-15. mi.com refuses automated requests (HTTP 403), so these were not re-read automatically. The profiles cite Xiaomi's regional (Saudi Arabia, UK) pages for the same models                            |
| OnePlus 15, 15R, 2                                                               | **Weaker evidence.** Supported by indexed official OnePlus content (search results quoting oneplus.com spec pages: 2772 × 1272 and 2800 × 1272), but direct retrieval of the spec pages was incomplete because they render specs with JavaScript. Re-check in a browser before launch if possible |

- [ ] Optional: re-check OnePlus 15 and 15R on their spec pages in a
      browser and record the result here.

Not covered by the registry (Custom size): Motorola, Nothing and other
brands; Redmi Note 15 Pro; iPhone Duo; foldable inner screens; Galaxy Z
Flip cover screens; Z Fold6 and Z Fold8 cover screens.

## 3. Repository preparation

- [x] package.json and package-lock.json: name `wishsylva`, version
      `1.0.0`, licence `GPL-3.0-only`; `"private": true` prevents
      accidental npm publication.
- [ ] Git author privacy (needs approval, rewrites local history): 1. On GitHub, Settings → Emails: enable "Keep my email addresses
      private" (and "Block command line pushes that expose my email").
      GitHub shows the noreply address
      (`<id>+<username>@users.noreply.github.com`). 2. In this repository:
      `git config user.email "<noreply address>"` 3. Before the first push only, reset the author of every local
      commit: `git rebase --root --exec "git commit --amend --no-edit --reset-author"` 4. Check: `git log --format='%an <%ae> | %cn <%ce>' | sort -u` shows
      only the intended identities (the `Co-Authored-By` trailers are
      not author fields).
- [ ] Clean install and every check passes (section "Commands" below).
- [ ] Bundle check passes (section "Commands" below).
- [ ] `grep -rl "TO BE PROVIDED" dist` finds nothing after `npm run build`.

## 4. Public repository audit

Run on a fresh clone of the local repository, after the author rewrite and
before creating the GitHub repository:
`git clone <path to this repository> /tmp/wishsylva-audit`.

- [ ] `git log --all --format='%an <%ae>%n%cn <%ce>' | sort -u` shows
      only the intended public identities.
- [ ] No private paths, personal details, credentials, backups, design
      kits, HEIC decoder sources or build output in any commit:
      `git log --all --stat` and
      `git grep -nIiE "/Users/|/home/|password|secret|api[_-]?key|heic-to|libheif|libde265" $(git rev-list --all)`.
- [ ] `node_modules/`, `dist/` and `.env*` files are absent from every
      commit.
- [ ] Every file in `public/legal/` and every licence notice is present
      and matches the lockfile (the notices test checks this).
- [ ] No GitHub Actions, issue templates or other files that publish data
      or contact external services unless reviewed.

## 5. GitHub publication (needs approval)

1. [ ] Create an **empty** public repository named `wishsylva` (no README,
       licence or .gitignore, so the first push does not conflict), either
       on github.com → New repository, or with the GitHub CLI from this
       directory: `gh repo create wishsylva --public --source . --remote origin`.
       Never create it from another project directory.
2. [ ] If created on the website: `git remote add origin <repository URL>`.
3. [ ] `git push -u origin main`.
4. [ ] On GitHub, confirm: the licence is detected as GPL-3.0, README
       renders, the file list matches the audited clone, the commit
       authors show the noreply identity.
5. [ ] Repository settings: description ("Make your dreams your
       wallpaper." or similar), website URL once known; consider enabling
       private vulnerability reporting.
6. [ ] Set `sourceCodeUrl` in `siteInfo.ts` to the repository URL, commit,
       and push.

## 6. Staging deployment on Cloudflare Pages (needs approval)

Recommended: Pages Git integration, so Cloudflare builds from the public
repository (no local build output, no source maps).

1. [ ] Cloudflare dashboard → Workers & Pages → Create → Pages → Connect
       to Git; authorise access to the `wishsylva` repository only.
2. [ ] Build settings: framework preset None, build command
       `npm run build`, build output directory `dist`, root directory
       empty, production branch `main`.
3. [ ] Environment variable `NODE_VERSION` = `24` (the repository also has
       `.nvmrc`); check the Node version in the first build log.
4. [ ] The first deployment is served at `https://<project>.pages.dev`.
       It is public: until the placeholders are filled in and the launch
       is approved, use it only for verification, or restrict it with
       Cloudflare Access.
5. [ ] Do not add a custom domain yet.

Alternative (direct upload, no Git integration): build locally with
`npm ci && npm run build`, confirm the bundle check, then
`npx wrangler pages deploy dist --project-name <project>`. This downloads
the Wrangler CLI at run time; it is not a project dependency. Never upload
a build made with `--sourcemap`.

Checks on the staging URL:

- [ ] `curl -I https://<staging>/` and `curl -I https://<staging>/editor`
      both return the headers from `public/_headers` (Cloudflare's docs do
      not say whether the SPA fallback response gets them).
- [ ] `/assets/*` returns `Cache-Control: public, max-age=31536000, immutable`.
- [ ] No top-level `404.html` (SPA routing depends on it).
- [ ] Browser console shows no CSP violations while uploading, editing,
      exporting and sharing.
- [ ] Cloudflare dashboard: Web Analytics disabled; no Zaraz, Rocket
      Loader, Email Obfuscation or other features that inject scripts or
      set cookies. The site sets no cookies.

## 7. Real-device verification (on staging)

- [ ] DEVICE_TESTING.md, every section, on every listed device/browser.
- [ ] HEIC: native decoding in Safari on a real iPhone and Mac; the
      explanatory message in Chrome, Firefox and Edge.
- [ ] Device picker: search, brand filters, Custom size, keyboard, and a
      short viewport / 200% zoom; only the list scrolls.
- [ ] New projects start with no device; restored projects keep theirs.
- [ ] Exported PNG matches the chosen device resolution exactly and has
      no frame, cutout or controls; set it as the wallpaper.
- [ ] Memory on an older iPhone: 50 large photos placed, then export at
      the largest registry size (1440 × 3200) and the largest custom size.
- [ ] VoiceOver pass (iOS and macOS) of the welcome page, dialogs, legal
      pages and recovery screen.

## 8. Production launch (needs approval)

- [ ] Custom domain (once chosen): Pages project → Custom domains → add
      it; HTTPS only (Always Use HTTPS); decide on HSTS. No Cache Rules
      for HTML.
- [ ] Repeat the phase 6 header, cache, CSP and cookie checks on the
      production domain.
- [ ] Optional: `og:url`, `og:image` and a canonical link in
      `index.html` once the domain is known (no social preview image
      exists yet).
- [ ] Smoke test on production: upload, edit, export, share, reload,
      saved projects.
- [ ] Tag the release commit: `git tag -a v1.0.0 -m "Wishsylva 1.0.0"`,
      `git push origin v1.0.0`.

## Ongoing rules

- Stored data: before any change, bump `CURRENT_SCHEMA_VERSION`, add a
  migration in `src/core/persistence/records.ts`, and test opening data
  saved by the previous release. Never rewrite records in place.
- Dependencies: on every change, confirm the bundle has no new packages,
  no HEIC/HEVC decoder and no WebAssembly; refresh `public/legal/` and
  `thirdPartyNotices.ts` (the notices test fails until both match the
  lockfile).
- HEIC: decoding stays native-only. Do not add heic-to, libheif, libde265
  or any HEVC decoder unless the patent licensing question is resolved.

## Commands

```sh
npm ci && npm run format:check && npm run lint && npx tsc -b && npm run test:run && npm run build
```

Bundle check. Every `node_modules` package in the `sources` of the
source maps must be listed in `src/features/legal/thirdPartyNotices.ts`
(Tailwind CSS is listed too: it ships as CSS, so it is not in the maps).

```sh
npx vite build --sourcemap --outDir /tmp/wishsylva-sourcemap
grep -ohE 'node_modules/(@[^/"]+/)?[^/"]+' /tmp/wishsylva-sourcemap/assets/*.map | sort -u
rm -rf /tmp/wishsylva-sourcemap

npm run build
find dist -name '*.wasm' -o -name '*.map'                 # must print nothing
grep -rliE 'heic-to|libheif|libde265|WebAssembly' dist    # must print nothing
grep -rl "TO BE PROVIDED" dist                            # must print nothing
```

## Known release risks (accepted or to be mitigated)

- HEIC support depends on the browser: Safari decodes HEIC natively;
  Chrome, Firefox and Edge users get a message asking them to use Safari
  or save the photo as JPEG.
- Editor memory: decoded working copies of every placed photo are kept
  while editing (up to 1600 px each, ~7.7 MB decoded; 50 photos ≈
  380 MB). They are released while the export dialog is open. Measure on
  older iPhones; lower WORKING_COPY_MAX_EDGE_PX if tabs are killed.
- Export memory: up to two full-resolution photos are decoded at once
  (a 50 MP photo ≈ 200 MB) plus the export canvas: 12 MB for the
  iPhone 12, up to 18 MB for the largest registry device (1440 × 3200)
  and up to about 34 MB for the largest custom size (8.4 MP). The custom
  size limits are not a guarantee of memory safety.
- Notch, Dynamic Island, camera hole and Home button are approximate
  editor guides (not to scale for every model).
- Operating systems may crop, scale or reposition wallpapers; the README
  tells users to keep important photos away from the edges.
- Data durability: projects exist only in this browser. Safari may delete
  them after 7 days without a visit (not for home-screen apps), any
  browser may evict them under storage pressure when persistent storage
  is denied (the UI shows a hint), and clearing site data deletes them.
  There is no project backup or file export.
- Undo history is session-only (lost on reload). Removed photos stay
  stored while undo can restore them and are cleaned up by the first save
  of the next session.
- Projects saved by earlier builds that converted HEIC to JPEG open and
  export in this build (verified in desktop Chrome only).
