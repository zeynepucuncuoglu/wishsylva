# Release checklist

Items that must be resolved before the public launch. Unchecked items in
the "Blockers" sections block the release.

## Blockers: operator and legal decisions

- [ ] Choose the project license (GPL-3.0 proposed; decide "only" or "or
      later"). Then add the full license text as `LICENSE`, set
      `"license"` in package.json, update the License section of
      README.md, and set `projectLicense` in `src/features/legal/siteInfo.ts`.
- [ ] Forest background artwork (`src/assets/backgrounds/forest-night.webp`):
      confirm who created it, with which tool, and that its terms allow
      redistribution in a public repository and on the website. Record
      this in THIRD_PARTY_NOTICES.md and `backgroundArtworkCredit` in
      `siteInfo.ts`. If it cannot be cleared, replace it.
- [ ] Fill in every `TO BE PROVIDED` value in `src/features/legal/siteInfo.ts`:
      operator name, country, contact email, privacy policy effective
      date, source code URL. `grep -rl "TO BE PROVIDED" dist` must find
      nothing after `npm run build`.
- [ ] Have the privacy policy (`src/pages/PrivacyPage.tsx`) reviewed for
      the operator's jurisdiction (for example GDPR information duties if
      the operator or users are in the EU/UK).
- [ ] "Dreamboard" is a working name: check the name and domain before
      publishing.

## Licensing (done; re-check on every dependency change)

- [x] HEIC photos are decoded only by the browser (Safari); no HEIC or
      HEVC decoder is bundled. Other browsers show an explanatory message.
- [x] Third-party notices for every bundled package (9, all MIT) and the
      Pixelify Sans font (OFL 1.1): `THIRD_PARTY_NOTICES.md`, the `/licenses`
      page, and full texts in `public/legal/` (copied to `dist/legal/`).
- [ ] Before each release, confirm the bundle has no new packages, no
      HEIC/HEVC decoder and no WebAssembly (commands below).
- [ ] When a dependency is updated, refresh its file in `public/legal/` and
      its entry in `thirdPartyNotices.ts`; the notices test fails until
      both match the lockfile.

Bundle check. Every `node_modules` package in the `sources` of the
source maps must be listed in `src/features/legal/thirdPartyNotices.ts`
(Tailwind CSS is listed too: it ships as CSS, so it is not in the maps).
Never deploy a build made with `--sourcemap`: source maps contain local
file paths.

```sh
npx vite build --sourcemap --outDir /tmp/dreamboard-sourcemap
grep -ohE 'node_modules/(@[^/"]+/)?[^/"]+' /tmp/dreamboard-sourcemap/assets/*.map | sort -u
rm -rf /tmp/dreamboard-sourcemap

npm run build
find dist -name '*.wasm' -o -name '*.map'                 # must print nothing
grep -rliE 'heic-to|libheif|libde265|WebAssembly' dist    # must print nothing
```

## Hosting (Cloudflare Pages)

- [x] SPA routing: Pages serves `index.html` for unmatched paths because
      the site has no top-level `404.html`. Do not add one.
- [x] `public/_headers`: Content Security Policy, nosniff, frame denial,
      no referrer, Permissions-Policy, COOP; hashed `/assets/*` cached for
      a year as immutable, everything else revalidated on every visit.
- [x] Chunk load failures (for example after a deploy) show a recovery
      screen that waits for pending saves before offering a reload.
- [ ] After the first deploy, verify on the real domain: - `curl -I https://<domain>/` and `curl -I https://<domain>/editor`
      both return the headers from `_headers` (Cloudflare's docs do not
      say whether the SPA fallback response gets them); - `/assets/*` returns `Cache-Control: public, max-age=31536000, immutable`; - the browser console shows no CSP violations while uploading,
      editing, exporting and sharing.
- [ ] Cloudflare dashboard: Web Analytics stays disabled; no Zaraz,
      Rocket Loader, Email Obfuscation or other features that inject
      scripts or set cookies (they would break the CSP or the privacy
      policy). Check that the site sets no cookies.
- [ ] Custom domain: HTTPS only (Always Use HTTPS). Decide on HSTS in the
      Cloudflare SSL/TLS settings. No Cache Rules for HTML: they can serve
      stale `index.html` after a deploy.
- [ ] Optional: add `og:url`, `og:image` and a canonical link to
      `index.html` once the domain is known (they need absolute URLs). No
      social preview image exists yet.

## Data safety

- [ ] Before any change to stored data: bump `CURRENT_SCHEMA_VERSION`, add
      a migration in `core/persistence/records.ts`, and test opening data
      saved by the previous release. Older tabs refuse newer data by
      design; never ship a change that rewrites records in place without a
      version bump.
- [x] Projects saved by earlier builds that converted HEIC to JPEG open and
      export in this build (verified in Chrome).

## Accessibility (decide before launch)

- [ ] The canvas is pointer/touch only: photos cannot be selected, moved,
      resized or rotated with the keyboard, and the canvas content is not
      exposed to screen readers. Decide whether this is acceptable for
      launch (keyboard editing is a feature, deferred by the freeze). The
      limitation is documented in README.md.
- [ ] Screen reader pass (VoiceOver on iOS and macOS) of the welcome page,
      dialogs, the legal pages and the recovery screen.

## Release testing

- [ ] Run every check from a clean install:
      `npm ci && npm run format:check && npm run lint && npm run test:run && npm run build`.
- [ ] DEVICE_TESTING.md on real devices.
- [ ] Low-memory devices: 50 large photos placed on the board, then export.

## Known release risks (accepted or to be mitigated)

- [ ] HEIC support depends on the browser: Safari decodes HEIC natively;
      Chrome, Firefox and Edge users get a message asking them to use Safari
      or save the photo as JPEG. Native decoding in Safari is not yet
      verified on a real device.
- [ ] Editor memory: decoded working copies of every placed photo are kept
      while editing (up to 1600 px each, ~7.7 MB decoded; 50 photos ≈
      380 MB). They are released while the export dialog is open. Measure
      on older iPhones; lower WORKING_COPY_MAX_EDGE_PX if tabs are killed.
- [ ] Export memory: up to two full-resolution photos are decoded at once
      (a 50 MP photo ≈ 200 MB) plus the export canvas: 12 MB for the
      iPhone 12, up to 18 MB for the largest registry device (1440 × 3200)
      and up to about 34 MB for the largest custom size (8.4 MP). Peak
      memory on iOS has not been measured on a real device.
- [ ] Device list: 116 profiles, each with an official source URL. Not
      covered (use Custom size): Motorola, Nothing, other brands; Redmi
      Note 15 Pro; iPhone Duo; foldable inner screens; Galaxy Z Flip cover
      screens; Z Fold6 and Z Fold8 cover screens. Re-check sources when
      adding models.
- [ ] Notch, Dynamic Island, camera hole and Home button are approximate
      editor guides (not to scale for every model).
- [ ] Operating systems may crop, scale or reposition wallpapers; the
      README tells users to keep important photos away from the edges.
- [ ] Data durability: projects exist only in this browser. Safari may
      delete them after 7 days without a visit (not for home-screen apps),
      any browser may evict them under storage pressure when persistent
      storage is denied (the UI shows a hint), and clearing site data
      deletes them. There is no project backup or file export.
- [ ] Undo history is session-only (lost on reload). Removed photos stay
      stored while undo can restore them and are cleaned up by the first
      save of the next session.
