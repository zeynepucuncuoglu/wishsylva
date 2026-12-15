# Release checklist

The path from the local release repository to the public launch, in
order. Unchecked items in a phase block the phases after it.

## 1. Decisions (operator)

Confirmed on 2026-12-16: product name Wishsylva; developer name
ZezeBuilds, the public pseudonym of the individual developer (not a
registered company or separate legal entity: never present it as one;
the developer's legal name is not to appear in the repository or the
app); public privacy and support contact
zezebuilds@gmail.com; operator country Türkiye; version 1.0.0; source
code licence GPL-3.0-only; proposed GitHub repository `wishsylva`;
hosting on Cloudflare Pages; free, with no advertisements, analytics or
accounts.

- [x] Project licence: GPL-3.0-only. `LICENSE` (unmodified text of
      https://www.gnu.org/licenses/gpl-3.0.txt, 674 lines),
      `"license": "GPL-3.0-only"` in package.json and package-lock.json,
      the License section of README.md, `projectLicense` in
      `src/features/legal/siteInfo.ts`, and an identical copy served at
      `/legal/GPL-3.0.txt`, linked from the Licenses page (checked by a
      test). README copyright notice: "Copyright © 2026 ZezeBuilds
      (pseudonym of the individual developer)".
- [ ] Forest background (`src/assets/backgrounds/forest-night.webp`):
      documented as AI-generated using ChatGPT, with no claim of exclusive
      copyright and no guarantee that it is free of third-party rights.
      Separate redistribution terms, kept apart from the GPL, are drafted
      in `ARTWORK-TERMS.md` (grantor: ZezeBuilds), referenced from
      README.md and THIRD_PARTY_NOTICES.md, and served unmodified at
      `/legal/ARTWORK-TERMS.txt`, linked from the Licenses page (checked
      by a test). Still needed: approve its wording, and confirm that the
      terms of the ChatGPT account used to generate the image allow
      publishing it in a public repository and on the website; if not,
      replace the image.
- [ ] Operator information: fill in every placeholder listed under
      "Remaining placeholders" below.
- [ ] Privacy policy (`src/pages/PrivacyPage.tsx`) reviewed for Türkiye
      (Personal Data Protection Law, KVKK, Law No. 6698) and, because the
      site is reachable from the EU/UK, for GDPR / UK GDPR information
      duties. The site collects no personal data; contact by email is the
      only processing (the operator's mailbox provider handles those
      emails). The review must decide whether, and how, the operator has
      to be identified beyond the pseudonym ZezeBuilds
      (`operatorIdentification`), and whether the pseudonymous copyright
      notice and artwork grantor are sufficient.
- [ ] Name and domain: formal trademark search for "Wishsylva" (at least
      TÜRKPATENT, EUIPO, WIPO Global Brand Database, USPTO) and the domain
      choice. A preliminary availability search passed. No domain or
      repository URL has been chosen yet.
- [ ] Accessibility sign-off: accept for launch that the editor canvas is
      pointer/touch only and its content is not exposed to screen readers
      (documented in README.md). Do not claim full WCAG compliance.

### Remaining placeholders

`grep -rn "TO BE PROVIDED" src README.md THIRD_PARTY_NOTICES.md ARTWORK-TERMS.md`
lists them. As of 2026-12-16:

| Where                                  | Value needed                                                                                                                                  |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `siteInfo.ts` `operatorIdentification` | Operator identification required by KVKK/GDPR beyond the pseudonym, if any. Pending legal review; a pseudonym does not by itself satisfy them |
| `siteInfo.ts` `privacyEffectiveDate`   | Date the privacy policy takes effect (the launch date)                                                                                        |
| `siteInfo.ts` `sourceCodeUrl`          | Public GitHub repository URL (known after GitHub publication)                                                                                 |

Filled in: `developerName` (ZezeBuilds), `contactEmail`
(zezebuilds@gmail.com), `operatorLocation` (Türkiye),
`backgroundArtworkCredit`, the README copyright notice ("ZezeBuilds
(pseudonym of the individual developer)") and the ARTWORK-TERMS.md
grantor (ZezeBuilds). Whether a pseudonymous copyright notice and grantor
are sufficient is part of the legal review below.

### GitHub identity (decided 2026-12-16)

- [x] Wishsylva is published from the developer's existing personal
      GitHub account as the repository `wishsylva`; no separate account
      or organisation. Full anonymity is not a requirement.
- [x] The existing Git author and committer names, the noreply address
      and the commit history stay unchanged. The account's username
      therefore appears in commit metadata and in the repository URL (and
      so in `sourceCodeUrl`); this is accepted.
- [x] ZezeBuilds remains the public-facing developer name and
      zezebuilds@gmail.com the public contact. The developer's legal name
      is not added to branding, documentation or application content.
- [ ] Legally required operator identification (`operatorIdentification`)
      stays unresolved pending the legal review in this phase.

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
- [x] Git author privacy: every local commit's author and committer use
      the GitHub noreply address (rewritten before any push, 2026-12-16).
      `user.email` is set in this repository only. The pre-rewrite backup
      lives outside the repository and must never be published.
- [ ] Every placeholder that can be filled before publication is filled
      and committed (only `sourceCodeUrl` may remain until phase 5).
- [ ] Clean install and every check passes (section "Commands" below).
- [ ] Bundle check passes (section "Commands" below).

## 4. Public repository audit

Run on a fresh clone, so only committed content is audited:

```sh
git clone --no-local <path to this repository> /tmp/wishsylva-audit
cd /tmp/wishsylva-audit
```

- [ ] Working tree of the source repository is clean (`git status`) and
      `main` is the only branch; no tags yet (`git branch -a`, `git tag`).
- [ ] Identities: `git log --all --format='%an <%ae>%n%cn <%ce>' | sort -u`
      prints only the noreply identity.
- [ ] Email addresses in content:
      `git grep -nIoE '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]+' $(git rev-list --all) | sed 's/^[^:]*:[^:]*:[^:]*://' | sort -u`
      prints only zezebuilds@gmail.com, `noreply@anthropic.com` (named in
      this checklist) and addresses inside third-party
      licence texts. Check commit messages too:
      `git log --all --format=%B | grep -oE '[^ <]+@[^ >]+' | sort -u`
      (expected: only `noreply@anthropic.com` from `Co-Authored-By`
      trailers).
- [ ] No private paths, credentials or decoder sources in any commit:
      `git grep -nIiE "/Users/|/home/|/private/tmp|password|secret|api[_-]?key|token|heic-to|libheif|libde265" $(git rev-list --all)`
      (review every hit; mentions in documentation that forbid these
      packages are expected).
- [ ] No unwanted files in any commit:
      `git log --all --name-only --format= | sort -u` contains no
      `node_modules/`, `dist/`, `.env*`, `*.map`, `*.wasm`, `*.bundle`,
      `*.tar*`, `*.zip`, design kits, screenshots or backups.
- [ ] Large files: `git rev-list --objects --all | git cat-file --batch-check='%(objectsize) %(rest)' | sort -n | tail`
      shows only expected assets (the forest background, fonts, lockfile).
- [ ] Legal files present: `LICENSE`, `ARTWORK-TERMS.md`,
      `THIRD_PARTY_NOTICES.md`, `public/legal/*` (the notices test
      checks them against the lockfile and the served GPL and artwork
      terms copies against `LICENSE` and `ARTWORK-TERMS.md`).
- [ ] No GitHub Actions, issue templates or other files that publish data
      or contact external services (`ls -a .github` fails or is reviewed).
- [ ] On the clean clone: `npm ci && npm run format:check && npm run lint && npx tsc -b && npm run test:run && npm run build`
      passes.
- [ ] Remove the clone afterwards: `rm -rf /tmp/wishsylva-audit`.

## 5. GitHub publication (needs approval)

Run from this repository only, never from another project directory or
the backups.

1. [ ] GitHub → Settings → Emails: "Keep my email addresses private" and
       "Block command line pushes that expose my email" are enabled.
2. [ ] Create an **empty** public repository named `wishsylva`: no README,
       licence or .gitignore, so the first push does not conflict.
       Website: github.com → New repository. Or GitHub CLI:
       `gh repo create wishsylva --public --description "Make your dreams your wallpaper."`
       (without `--source`/`--push`, so nothing is pushed yet).
3. [ ] `git remote add origin https://github.com/<owner>/wishsylva.git`
       (`<owner>`: the developer's personal GitHub username)
       and check it with `git remote -v`.
4. [ ] Last look before pushing: `git status` is clean,
       `git log --oneline` shows the audited commits,
       `git log --format='%ae %ce' | sort -u` shows only the noreply
       address.
5. [ ] `git push -u origin main` (main only; no `--all`, no `--tags`).
6. [ ] On GitHub, confirm: the licence is detected as GPL-3.0, README
       renders, the file list matches the audited clone, the commits show
       the noreply identity.
7. [ ] Repository settings: description, website URL once a domain
       exists; consider enabling private vulnerability reporting.
       Leave Actions, Pages and Discussions off unless needed.
8. [ ] Set `sourceCodeUrl` in `siteInfo.ts` to
       `https://github.com/<owner>/wishsylva`, run all checks, commit
       (`chore: link the public source repository`) and push.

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
