# Release checklist

The path from the local release repository to the public launch, in
order. Unchecked items in a phase block the phases after it.

## 1. Decisions (operator)

- [ ] Project licence: GPL-3.0-only is proposed. Once approved, add the
      full licence text as `LICENSE`, set `"license": "GPL-3.0-only"` in
      package.json, update the License section of README.md and set
      `projectLicense` in `src/features/legal/siteInfo.ts`.
- [ ] Forest background (`src/assets/backgrounds/forest-night.webp`):
      generated with ChatGPT. Record its provenance in
      THIRD_PARTY_NOTICES.md and `backgroundArtworkCredit` in `siteInfo.ts`,
      without claiming guaranteed exclusive copyright. Confirm the
      generator's terms allow redistribution in a public repository and on
      the website; if not, replace the image.
- [ ] Operator details: fill in every `TO BE PROVIDED` value in
      `src/features/legal/siteInfo.ts` (operator name, country, contact
      email, privacy policy effective date, source code URL).
- [ ] Privacy policy (`src/pages/PrivacyPage.tsx`) reviewed for the
      operator's jurisdiction (for example GDPR information duties if the
      operator or users are in the EU/UK).
- [ ] Name and domain: the product is now named Wishsylva (package and
      proposed GitHub repository `wishsylva`). A preliminary availability
      search passed; formal trademark and domain checks are still pending.
      No domain, repository URL or contact email has been chosen yet.
- [ ] Accessibility sign-off: accept for launch that the editor canvas is
      pointer/touch only and its content is not exposed to screen readers
      (documented in README.md). Do not claim full WCAG compliance.

## 2. Device registry

116 profiles, each citing an official source. Spot-check on 2026-12-14
(cited pages fetched and compared; no value was found to be wrong):

- [x] Apple: 15 of 32 models checked against their cited pages (iPhone
      18 Pro/Pro Max, Air, 17, 17e, 17 Pro Max, 16e, 16, 15 Plus, 14 Plus,
      13 mini, 12, SE 3rd gen, 11, 11 Pro): all match.
- [x] Samsung S series (21 models, developer emulator-skin page) and S24,
      S24+, S24 Ultra (Samsung UK comparison page): all match.
- [x] Samsung A series (18) and Z Flip4–Flip8 (6, emulator-skin page):
      all match. The page does not label which screen; the values are the
      main screens.
- [x] Google Pixel (20 models, Pixel tech specs page): all match; 10 were
      read verbatim, 10 only via a summary of the page.
- [ ] Galaxy Z Fold7 cover screen (1080 × 2520): **not confirmed.** The
      cited Samsung UK specs page shows no display values without
      JavaScript, and the Samsung Z emulator-skin page lists the Fold7 only
      with 1968 × 2184 (its main screen). Confirm on an official page in a
      browser, or remove the profile (users can use Custom size).
- [ ] Xiaomi, Redmi and POCO (11 models): not confirmed; mi.com refused
      automated requests. Check each cited page in a browser.
- [ ] OnePlus 15 and 15R: not confirmed; the cited pages load their specs
      with JavaScript. Check in a browser. (OnePlus 13 and 13R match.)
- [ ] Pixel values read only via a summary (11 Pro, 11, 10 Pro XL, 10 Pro,
      10a, 10 Pro Fold outer, 9 Pro, 9, 8 Pro, 8a, 7): confirm in a
      browser.
- [ ] Apple models not in the sample (17 Pro, 16 Pro Max, 16 Pro,
      16 Plus, 15 Pro Max, 15 Pro, 15, 14 Pro Max, 14 Pro, 14, 13 Pro Max,
      13 Pro, 13, 12 Pro Max, 12 Pro, 12 mini, 11 Pro Max): optional
      check.

Not covered by the registry (Custom size): Motorola, Nothing and other
brands; Redmi Note 15 Pro; iPhone Duo; foldable inner screens; Galaxy Z
Flip cover screens; Z Fold6 and Z Fold8 cover screens.

## 3. Repository preparation

- [ ] Git author privacy: configure the GitHub noreply email
      (`git config user.email <id>+<user>@users.noreply.github.com`) and
      rewrite the author of the existing local commits to it before the
      first push. Check with `git log --format='%an <%ae>'`.
- [ ] package.json: the name is `wishsylva`; decide the release version
      (currently `0.0.0`) and add the `license` field (phase 1).
- [ ] README.md: replace "The project license has not been chosen yet"
      with the chosen licence; keep the HEIC, privacy and accessibility
      sections accurate.
- [ ] Clean install and every check passes (section "Commands" below).
- [ ] Bundle check passes (section "Commands" below).
- [ ] `grep -rl "TO BE PROVIDED" dist` finds nothing after `npm run build`.

## 4. Public repository audit

Run on a fresh clone of the local repository, before creating the GitHub
repository.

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

## 5. GitHub publication

- [ ] Create the public repository from the audited local repository
      only (never from another project directory).
- [ ] Push `main`; confirm the repository shows the licence, README and
      the expected file list.
- [ ] Set `sourceCodeUrl` in `siteInfo.ts` to the repository URL if it was
      not known before.

## 6. Staging deployment (Cloudflare Pages)

- [ ] Build command `npm run build`, output directory `dist`, Node 24.
- [ ] Never deploy a build made with `--sourcemap` (source maps contain
      local file paths).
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

## 8. Production launch

- [ ] Custom domain: HTTPS only (Always Use HTTPS); decide on HSTS. No
      Cache Rules for HTML.
- [ ] Repeat the phase 6 header, cache, CSP and cookie checks on the
      production domain.
- [ ] Optional: `og:url`, `og:image` and a canonical link in
      `index.html` once the domain is known (no social preview image
      exists yet).
- [ ] Smoke test on production: upload, edit, export, share, reload,
      saved projects.
- [ ] Tag the release commit.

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
