# Release checklist

The path from the local release repository to the public launch, in
order. Unchecked items in a phase block the phases after it.

## 1. Decisions (operator)

Confirmed on 2026-12-16: product name Wishsylva; developer name
ZezeBuilds, the public pseudonym of the individual developer (not a
registered company or separate legal entity: never present it as one;
the developer's legal name appears only as the operator identification
in the privacy policy, approved 2026-12-17); public privacy and support
contact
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
- [x] Forest background (`src/assets/backgrounds/forest-night.webp`):
      documented as AI-generated using ChatGPT, with no claim of exclusive
      copyright and no guarantee that it is free of third-party rights.
      Separate redistribution terms, kept apart from the GPL, are in
      `ARTWORK-TERMS.md` (grantor: ZezeBuilds), referenced from
      README.md and THIRD_PARTY_NOTICES.md, and served unmodified at
      `/legal/ARTWORK-TERMS.txt`, linked from the Licenses page (checked
      by a test). 2026-12-17: the operator approved the wording of
      ARTWORK-TERMS.md and checked OpenAI's official Terms of Use
      regarding ownership of outputs. This is not a clearance of
      third-party intellectual property rights, which remains
      unassessed (the terms make no representation about them).
- [x] Operator information: fill in every placeholder listed under
      "Remaining placeholders" below. No placeholders remain. The KVKK
      Article 9 transfer basis placeholder was removed from the policy on
      2026-12-18 at the operator's request; the question stays open below.
- [ ] Privacy policy legal review (`src/pages/PrivacyPage.tsx`). The
      policy was revised on 2026-12-16 to cover support emails and Gmail,
      purposes, legal bases, retention, data subject rights and how to
      exercise them, complaints to supervisory authorities, and
      international transfers. Its statements of law and provider
      practice follow the sources under "Privacy policy sources" below.
      Wherever a decision is the operator's or a lawyer's, it says
      `TO BE PROVIDED … pending legal review`. Using the pseudonym does
      not by itself satisfy KVKK or GDPR. Questions for the reviewer:
    - [x] Resolved 2026-12-17 by the operator's decision: the privacy
          policy names the developer's legal name as operator, publishing
          as ZezeBuilds. Whether the pseudonymous README copyright notice
          and ARTWORK-TERMS.md grantor are sufficient remains open.
          Original question — operator identification
          (`operatorIdentification`): KVKK Article
          10(1)(a) requires informing data subjects of "the identity of the
          data controller"; GDPR Article 13(1)(a) requires "the identity and
          the contact details of the controller". Does the pseudonym
          ZezeBuilds plus the contact email suffice, or must more be
          published? Also: are the pseudonymous README copyright notice
          and ARTWORK-TERMS.md grantor sufficient?
    - [ ] Legal bases for answering emails and for hosting, under KVKK
          Article 5(2) and GDPR Article 6(1): drafted in section 5 of the
          policy as the operator's own assessment (see "Privacy
          assessment"); confirm.
    - [ ] Retention of support emails (GDPR Article 13(2)(a) requires the
          period or the criteria): the policy gives criteria ("only as long
          as necessary … and to meet applicable legal obligations");
          confirm that criteria without a fixed period are enough.
    - [ ] International transfers (the policy states no transfer basis
          since 2026-12-18; still unresolved): KVKK Article 9 as
          amended by Law No. 7499 (in force 1 June 2024) requires an
          adequacy decision, an appropriate safeguard (for example a Board
          standard contract, notified to the Authority within five business
          days of signature) or, for incidental transfers only, an Article
          9(6) exception. Which applies to Cloudflare (US/EEA) and Google
          (worldwide), and is any action needed (for example accepting
          Cloudflare's Customer DPA, which applies only when agreed as part
          of a main agreement)? The providers' DPF/SCC statements cover data
          from the EEA, Switzerland and the UK, not transfers from Türkiye.
    - [ ] Applicability of the GDPR and UK GDPR to a Türkiye-based operator
          of a free website (Article 3(2): offering services to people in
          the EU/UK). If they apply, is an EU/UK representative needed
          (Article 27(1)), or does the Article 27(2)(a) exemption for
          occasional, low-risk processing apply?
    - [ ] Roles: Cloudflare's privacy policy says it is a processor of
          "Customer Logs" and a controller for other data, and that it has
          no direct relationship with End Users. Google processes the
          mailbox under its consumer terms. Confirm how to describe both.
    - [ ] KVKK request procedure: Article 13 allows requests "in writing or
          by other means to be determined by the Board". The Board's
          communiqué on application methods was not read (see sources).
          Confirm that email requests are acceptable and whether the policy
          must list other methods.
    - [ ] Whether registration with the Data Controllers' Registry (VERBIS)
          or any other KVKK formality applies (not researched).
    - [ ] Whether the policy must also be offered in Turkish.
- [ ] Trademark: formal clearance search for "Wishsylva" (at least
      TÜRKPATENT, EUIPO, WIPO Global Brand Database, USPTO). A preliminary
      availability search passed.
- [x] Domain (decided 2026-12-16): no custom domain for v1.0.0. The site
      launches on Cloudflare Pages' default `<project>.pages.dev`
      address.
- [x] Accessibility sign-off (2026-12-17): the operator accepted for
      v1.0.0 that the editor canvas is pointer/touch only and its content
      is not exposed to screen readers (documented in README.md). Do not
      claim full WCAG compliance.

### Remaining placeholders

`grep -rn "TO BE PROVIDED" src README.md THIRD_PARTY_NOTICES.md ARTWORK-TERMS.md`
lists them. As of 2026-12-17:

None as of 2026-12-18. The `transferMechanism` placeholder was removed
from the policy and `siteInfo.ts` at the operator's request; the KVKK
Article 9 transfer basis is not resolved and stays an open legal-review
item (see "Privacy policy legal review" above).

Resolved on 2026-12-17 (wording awaiting the operator's approval): the
legal bases and the email retention rule are now written directly in
section 5 of the simplified privacy policy (`PrivacyPage.tsx`); see
"Privacy assessment" below.

Filled in on 2026-12-17: `operatorIdentification` (the developer's
legal name, approved by the developer, publishing as ZezeBuilds) and
`privacyEffectiveDate` (18 December 2026, the planned publication date;
change it if the policy is published on a later day).

Filled in: `sourceCodeUrl` (https://github.com/zeynepucuncuoglu/wishsylva),
`developerName` (ZezeBuilds), `contactEmail`
(zezebuilds@gmail.com), `operatorLocation` (Türkiye),
`backgroundArtworkCredit`, the README copyright notice ("ZezeBuilds
(pseudonym of the individual developer)") and the ARTWORK-TERMS.md
grantor (ZezeBuilds). Whether a pseudonymous copyright notice and grantor
are sufficient is part of the legal review below.

### Privacy policy sources (read 2026-12-16)

Primary sources for the statements in the privacy policy. Re-check them
before launch and whenever the policy changes.

| Statement                                                                                                                                                               | Source                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| KVKK Articles 5, 9 (amended by Law No. 7499, 2 March 2024), 10, 11, 13, 14                                                                                              | Personal Data Protection Authority, English text: https://www.kvkk.gov.tr/Icerik/6649/Personal-Data-Protection-Law (read in full; the page marks Article 9 "Amended: 2/3/2024- Art. 7499/34"). Official Turkish text: https://www.mevzuat.gov.tr/mevzuatmetin/1.5.6698.pdf (downloaded, not read)                                                               |
| KVKK request: 30 days, free of charge unless extra cost (Board tariff)                                                                                                  | KVKK Article 13(2), same source                                                                                                                                                                                                                                                                                                                                 |
| KVKK complaint: 30 days after the answer, in any case 60 days after the request                                                                                         | KVKK Article 14(1)–(2), same source                                                                                                                                                                                                                                                                                                                             |
| GDPR Articles 3(2), 6(1), 12(3), 13, 27, 77(1)                                                                                                                          | Regulation (EU) 2016/679 as adopted, on legislation.gov.uk: https://www.legislation.gov.uk/eur/2016/679/article/3/adopted (and `/6/`, `/12/`, `/13/`, `/27/`, `/77/`). EUR-Lex refused automated access (HTTP 202, empty), so it was not read                                                                                                                   |
| GDPR rights, Articles 15–22                                                                                                                                             | Article 13(2)(b) and (f) of the same text (read); also the basis for "no automated decision-making" (13(2)(f)) and "not required to provide data" (13(2)(e))                                                                                                                                                                                                    |
| EU complaint venues and authority list                                                                                                                                  | GDPR Article 77(1) (above); EDPB members: https://www.edpb.europa.eu/about-edpb/about-edpb/members_en                                                                                                                                                                                                                                                           |
| UK: complaint to the controller, then to the Information Commission                                                                                                     | Data Protection Act 2018 ss. 164A and 165, as amended by the Data (Use and Access) Act 2025 (UK GDPR Article 77 omitted 19.6.2026; "Commission" from 30.9.2026): https://www.legislation.gov.uk/ukpga/2025/18/section/103 and https://www.legislation.gov.uk/ukpga/2018/12/section/165. The ICO website refused automated access (HTTP 403), so no URL is given |
| UK GDPR territorial scope                                                                                                                                               | https://www.legislation.gov.uk/eur/2016/679/article/3                                                                                                                                                                                                                                                                                                           |
| Cloudflare: data processed, roles, "primarily store … in the United States and the European Economic Area", EU-U.S. DPF, Swiss-U.S. DPF, UK Extension, SCCs as fallback | https://www.cloudflare.com/privacypolicy/ (effective 4 November 2025; it announces an updated version effective 15 January 2027: re-read before launch)                                                                                                                                                                                                         |
| Cloudflare cookies are set only by optional features (Bot Management, Bot Fight Mode, rate limiting, Load Balancing, Waiting Room, Always Online, challenges)           | https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/ (modified 10 November 2026)                                                                                                                                                                                                                                   |
| Cloudflare Customer DPA applies only when agreed as part of a main agreement                                                                                            | https://www.cloudflare.com/cloudflare-customer-dpa/ (version 6.4, effective 3 April 2026)                                                                                                                                                                                                                                                                       |
| Google: "servers around the world", adequacy mechanisms, EU-U.S. and Swiss-U.S. DPF and UK Extension                                                                    | https://policies.google.com/privacy/frameworks (effective 23 August 2025); privacy policy https://policies.google.com/privacy (effective 10 December 2026; the transfer and controller sections were only read through a summary)                                                                                                                               |
| KVKK legitimate interest: two-step test, not a catch-all (Board decision 2019/78)                                                                                       | KVKK Publication No. 113, November 2025, p. 43: https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/MTY5MjNmNmIwZWY3YTE.pdf (read 2026-12-17)                                                                                                                                                                                                                   |
| KVKK transfers abroad: cloud storage abroad is a transfer; incidental transfers only                                                                                    | KVKK Publications No. 48, Guide on Transfers of Personal Data Abroad, January 2025, pp. 16, 64–66: https://www.kvkk.gov.tr/Icerik/8142/Kisisel-Verilerin-Yurt-Disina-Aktarilmasi-Rehberi (read 2026-12-17)                                                                                                                                                      |
| KVKK Articles 4(2)(d), 5(2), 9, 10(1), 13 (re-read)                                                                                                                     | https://www.kvkk.gov.tr/Icerik/6649/Personal-Data-Protection-Law (read 2026-12-17)                                                                                                                                                                                                                                                                              |
| GDPR Articles 5(1)(e), 6(1), 13(1)–(2)(a)                                                                                                                               | https://www.legislation.gov.uk/eur/2016/679/article/5/adopted (and `/6/`, `/13/`); read 2026-12-17 through a summary limited to short quotes                                                                                                                                                                                                                    |
| Google: Turkish SCCs only under the Cloud Data Processing Addendum, billing address in Turkey, customer notifies within five business days                              | https://cloud.google.com/terms/data-processing-addendum (last modified 15 December 2026; Turkey section read in full 2026-12-17)                                                                                                                                                                                                                                |
| Cloudflare Customer DPA: no Türkiye/KVKK terms; EEA, Swiss, UK transfers                                                                                                | https://www.cloudflare.com/cloudflare-customer-dpa/ (version 6.4, effective 3 April 2026; full text searched 2026-12-17)                                                                                                                                                                                                                                        |
| Gmail Trash: deleted messages kept up to 30 days; Google deletion process                                                                                               | https://support.google.com/mail/answer/7401 and https://policies.google.com/technologies/retention (read 2026-12-17)                                                                                                                                                                                                                                            |
| Safari: script-writable storage (including IndexedDB) deleted after seven days of Safari use without user interaction; not expected for home-screen web apps            | WebKit blog, 24 March 2020: https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ ; still described by MDN (modified 5 January 2026): https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria                                                                                                      |
| Persistent storage can exclude an origin from eviction; Safari grants it by heuristics                                                                                  | WebKit blog, 10 August 2023: https://webkit.org/blog/14403/updates-to-storage-policy/                                                                                                                                                                                                                                                                           |
| Private browsing data is usually deleted when the private session ends                                                                                                  | MDN, same page                                                                                                                                                                                                                                                                                                                                                  |

Checked in the app (2026-12-16): the app calls `navigator.storage.persist()`
(`ProjectProvider.tsx`); an exported PNG contains only `IHDR`, `IDAT` and
`IEND` chunks (no metadata); under the production headers the app makes
no requests to other sites and sets no cookies.

### Privacy assessment (2026-12-17)

Facts verified in official sources (added to the table above); the
conclusions are the operator's own assessment, not legal advice.

- Legitimate interest (KVKK Article 5(2)(f)): the Authority describes a
  two-step test — a legitimate interest of the controller must exist,
  and the processing must not harm the data subject's fundamental rights
  and freedoms — and says it is neither a last resort nor a catch-all
  condition (KVKK Publication No. 113, November 2025, citing Board
  decision 2019/78). Replying to emails people choose to send, and
  serving the website, appear to meet it: the purpose is specific, the
  data (sender details, message, connection data) is needed for it, the
  sender expects a reply, and retention is limited. Requests about
  personal data are answered under the legal obligation in KVKK Article
  13 (Article 5(2)(ç)). GDPR Article 6(1)(c) for such requests assumes
  the GDPR applies (open question below).
- Transfers abroad (KVKK Article 9): storage in a cloud abroad run by a
  service provider counts as a transfer (Authority guide on transfers
  abroad, January 2025, p. 16). Exceptions under Article 9(6) are only for
  incidental transfers — one-off or a few, not continuous, outside the
  ordinary course — and "regular transfers resulting from an ongoing
  relationship" are not incidental (same guide, pp. 64–66).
    - No adequacy decision by the Board was found (searched 2026-12-17;
      not confirmed against an official list).
    - Cloudflare: the Customer DPA (v6.4, effective 3 April 2026) does not
      mention Türkiye or KVKK; it covers transfers from the EEA, Switzerland
      and the UK only. No KVKK standard contract from Cloudflare was found.
    - Google: Turkish standard contract clauses are offered only under the
      Cloud Data Processing Addendum (last modified 15 December 2026), which
      applies to business agreements (Google Cloud, Google Workspace, Cloud
      Identity), only "if Customer's billing address is in Turkey", and the
      customer must notify the Authority within five business days. Nothing
      was found for a free personal Gmail account.
    - Conclusion: no Article 9 basis is currently in place for either
      provider. The transfer basis stays open for legal review (the
      placeholder was removed from the policy on 2026-12-18); options
      are listed in the report to the operator (for example moving the
      contact mailbox to Google Workspace with the Turkish clauses).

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
- [x] Operator identification (2026-12-17): the developer approved
      naming their legal name in the privacy policy only, as the
      operator publishing as ZezeBuilds. Branding, documentation and the
      rest of the app keep ZezeBuilds.

### Photo privacy and security audit (2026-12-16)

Method: production build served locally with the exact `public/_headers`
rules, Chrome driven by Playwright, network monitored through the
DevTools protocol plus wrappers around `fetch`, XHR, `sendBeacon` and
`WebSocket`, and IndexedDB inspected after every step. Synthetic files:
a JPEG with marker strings in its file name, EXIF ImageDescription (with
fake GPS text) and a JPEG comment; a 3000 × 2000 PNG; a corrupt JPEG; an
empty file; a 7500 × 7500 (56 MP) PNG; an SVG with a script, an external
image and a `foreignObject`; a plain SVG with a script and an external
image. A local trap server recorded any request the SVGs might make.

Results:

- Network: during upload, editing, duplicate, delete, export, download,
  share, photo removal, reload, a reload during an import, a new project
  and project deletion, every request was a same-origin `GET` for the
  app's own files (8 URLs). No request had a body, no URL contained a
  marker, nothing reached another host, the trap server was never hit,
  and no cookies were set. The same run passed with `connect-src 'none'`.
- Rejections: corrupt ("couldn't be opened"), empty, 56 MP ("larger than
  50 megapixels", checked from the header before drawing) and the SVG
  with `foreignObject` ("a preview couldn't be created"). A plain SVG is
  accepted; its script did not run and its external image was not
  fetched (SVGs are only ever loaded as images).
- Export: the PNG contains only `IHDR`, `IDAT` and `IEND` chunks and no
  marker. The shared file is named `wishsylva-<device>-<w>x<h>.png`.
- Storage: originals are stored unchanged, EXIF included (disclosed in
  the privacy policy); thumbnails and downscaled working copies are
  re-encoded by canvas and carry no metadata. Each photo record belongs
  to exactly one project (`projectId` index; random UUID keys). Placements
  reference photos; duplicating or deleting a placement never touches
  the photo record.
- Deletion: removing a photo keeps its record while undo can bring it
  back; it is deleted by the first save after the project is next opened
  (checked across a reload). Deleting a project deletes all of its photo
  records in the same transaction. Records written by a newer app
  version are never deleted. Saves are single transactions, so a failed
  or interrupted save writes nothing; after a reload during an import no
  dangling, missing or unlisted records were found.
- No automatic expiry: Wishsylva never deletes projects or photos on a
  timer. Only the browser can evict them (storage pressure, Safari's
  seven-day rule, private windows).
- XSS: no `innerHTML`, `dangerouslySetInnerHTML`, `eval` or similar in
  the source; file names, project names and URL parameters are rendered
  as text by React; the `device` URL parameter is only compared with the
  project's device. The CSP blocks inline and third-party scripts.
- Regression tests added in `projectRepository.test.ts`: leftover photo
  records are deleted by the first save after opening; newer-version
  records are never leftovers; a save that fails part-way writes nothing;
  deleting a project leaves no photo record.

Not covered: Safari, Firefox and real devices; HEIC; memory exhaustion
beyond the size limits (see "Known release risks").

Decision (2026-12-16): the limitations above are accepted for v1.0.0,
and the photo lifecycle, IndexedDB persistence and CSP (including
`connect-src 'self'`) stay as they are. The Cloudflare-specific checks
moved to phase 6 and real-device testing to phase 7.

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
- [x] Every placeholder that can be filled before publication is filled
      and committed. The `transferMechanism` placeholder was removed on
      2026-12-18 instead; KVKK Article 9 stays open pending legal review.
- [x] Dependency advisories (2026-12-16): `npm audit` reported
      cross-spawn 7.0.6 (GHSA-ghv9-86vm-4v8m critical, GHSA-m6qr-m48x-3xhh
      high, GHSA-w3gc-668g-rf8f high; Windows command/argument injection;
      fixed in 7.1.1) and minimatch 11.0.9 (GHSA-3924-r96c-gp9w low;
      fixed in 11.0.10). Both were development-only (via eslint and
      typescript-eslint), never in the bundle. Updated within the existing
      ranges to cross-spawn 7.1.2 and minimatch 11.0.13 (lockfile only,
      no new packages); `npm audit` now reports 0.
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
- [ ] Legal and policy files present: `LICENSE`, `ARTWORK-TERMS.md`,
      `SECURITY.md`,
      `THIRD_PARTY_NOTICES.md`, `public/legal/*` (the notices test
      checks them against the lockfile and the served GPL and artwork
      terms copies against `LICENSE` and `ARTWORK-TERMS.md`).
- [ ] No GitHub Actions, issue templates or other files that publish data
      or contact external services (`ls -a .github` fails or is reviewed).
- [ ] On the clean clone: `npm ci && npm run format:check && npm run lint && npx tsc -b && npm run test:run && npm run build`
      passes.
- [ ] Remove the clone afterwards: `rm -rf /tmp/wishsylva-audit`.

## 5. GitHub publication

Run from this repository only, never from another project directory or
the backups.

Done on 2026-12-16:

- [x] Empty repository `zeynepucuncuoglu/wishsylva` created on GitHub
      (no README, licence or .gitignore). It was public at first; the
      push waited until it was switched to **private**.
- [x] Before pushing: working tree clean, HEAD `c6118a8`, 11 commits,
      every author and committer the noreply address.
- [x] `git remote add origin https://github.com/zeynepucuncuoglu/wishsylva.git`;
      `git push -u origin main` (main only, no tags, no force).
- [x] On GitHub: remote `HEAD` and `main` at `c6118a8`; the 11 commits
      match the local history (same hashes and order), all with the
      noreply identity; licence detected as GPL-3.0; no tags.
- [x] Repository settings checked (GitHub API): private; default branch
      `main`; description "A browser-based vision board and wallpaper
      maker. Make your dreams your wallpaper."; no website URL; Wiki,
      Discussions and Pages off; Issues and Projects on; only the owner
      has access; no deploy keys, webhooks or workflows. Actions is
      enabled with "allow all actions", but the repository has no
      workflows. Branch protection and rulesets are not available for a
      private repository on the free plan.
- [x] `sourceCodeUrl` in `siteInfo.ts` set to
      `https://github.com/zeynepucuncuoglu/wishsylva`.

Still open:

- [ ] Operator: confirm in GitHub → Settings → Emails that "Keep my email
      addresses private" and "Block command line pushes that expose my
      email" are enabled (the API token cannot read these settings).
- [x] Repository made public by the operator (verified 2026-12-17:
      GitHub reports it public; the source code link
      `https://github.com/zeynepucuncuoglu/wishsylva` returns HTTP 200).
- [ ] After it is public, optionally: protect `main` (no force pushes or
      deletion) and enable private vulnerability reporting (then mention
      it in SECURITY.md). Consider disabling Actions and Projects while
      they are unused.
- [ ] Website URL in the repository settings once the Pages address is
      known.

## 6. Staging deployment on Cloudflare Pages

Deployed with Pages Git integration from the `wishsylva` repository
(Cloudflare builds from GitHub; no local build output, no source maps).

Settings in use (confirmed by the operator, 2026-12-16/17):

- [x] Project `wishsylva`, production branch `main`, framework preset
      None, root directory empty.
- [x] Build command `npm ci && npm run build`, output directory `dist`;
      environment variables `NODE_VERSION` = `24` and
      `SKIP_DEPENDENCY_INSTALL` = `1` (so the install uses exactly the
      lockfile). No other variables or secrets are needed.
- [x] Web Analytics disabled.
- [x] Preview deployments disabled (Branch control → Preview branch:
      None).
- [x] Automatic production deployments enabled: every push to `main` is
      built and published to production straight away.
- [x] Served at `https://wishsylva.pages.dev`, publicly reachable (no
      Cloudflare Access). No custom domain for v1.0.0.

Checks on the live URL (2026-12-16, desktop Chrome and curl):

- [x] The deployed files are identical to a local build of `60b2dc7`
      (23 files; re-checked 2026-12-17).
- [x] `/` and `/editor` (SPA fallback) both return the headers from
      `public/_headers`; HTTP redirects to HTTPS.
- [x] `/assets/*` returns `Cache-Control: public, max-age=31536000, immutable`.
- [x] No top-level `404.html`; direct navigation and reload work on app
      routes.
- [x] No cookies set and no requests to other sites during import, edit,
      save, reload, export and delete; no CSP violations in the console.
- [x] **Cookies and script injection (dashboard review by the operator,
      2026-12-18):** Web Analytics disabled; no custom domains attached
      (production is `wishsylva.pages.dev`, so no zone-level features
      such as Rocket Loader, Email Obfuscation, Zaraz or Bot Fight Mode
      are configured for it); production branch `main`; automatic
      deployments enabled; deployed commit `60b2dc7`; no bindings or
      deploy hooks.
    - Pages Functions: not confirmed in the dashboard. The repository
      contains no `functions/` directory, `_worker.js`, `_routes.json` or
      Wrangler configuration (checked 2026-12-18).
    - Access policy toggle: not reported in the dashboard review; the
      production address is publicly reachable without an Access login.
    - Live responses (2026-12-17): no `Set-Cookie` header on `/` and no
      Cloudflare analytics, Rocket Loader, email-decode, Zaraz or
      challenge scripts in the page.
    - Visitor-level data shown to the operator in the dashboard: not
      reviewed. The simplified policy no longer states what the operator
      can see there.
- [ ] Optional, not planned for v1.0.0: if Safari and Firefox pass the
      full workflow with `connect-src 'none'`, consider tightening it
      (Chrome passed; Vite's module-preload polyfill would be blocked
      only in browsers without `modulepreload` support).

## 7. Real-device verification (on staging)

Reported by the operator on 2026-12-17: the real-device tests were
completed successfully.

- [x] DEVICE_TESTING.md, every section, on every listed device/browser.
- [x] HEIC: native decoding in Safari on a real iPhone and Mac; the
      explanatory message in Chrome, Firefox and Edge.
- [x] Device picker: search, brand filters, Custom size, keyboard, and a
      short viewport / 200% zoom; only the list scrolls.
- [x] New projects start with no device; restored projects keep theirs.
- [x] Exported PNG matches the chosen device resolution exactly and has
      no frame, cutout or controls; set it as the wallpaper.
- [x] Memory on an older iPhone: 50 large photos placed, then export at
      the largest registry size (1440 × 3200) and the largest custom size.
- [x] VoiceOver pass (iOS and macOS) of the welcome page, dialogs, legal
      pages and recovery screen.

## 8. Production launch (needs approval)

- [ ] v1.0.0 launches on the default `https://<project>.pages.dev`
      address (no custom domain). Choose the Pages project name with care:
      it becomes the public address.
- [ ] Repeat the phase 6 header, cache, CSP and cookie checks on the
      production address.
- [ ] Later, if a custom domain is added: Pages project → Custom domains;
      HTTPS only; decide on HSTS; no Cache Rules for HTML; update
      `og:url`/canonical and re-check the privacy policy.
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
  them after seven days of Safari use without interaction with the site
  (not expected for home-screen apps), any
  browser may evict them under storage pressure when persistent storage
  is denied (the UI shows a hint), and clearing site data deletes them.
  There is no project backup or file export.
- Undo history is session-only (lost on reload). Removed photos stay
  stored while undo can restore them and are cleaned up by the first save
  of the next session.
- Projects saved by earlier builds that converted HEIC to JPEG open and
  export in this build (verified in desktop Chrome only).
- iCloud photos (observed on a real iPhone, 2026-12-16): when the
  selected photos are stored in iCloud rather than on the device, iOS
  downloads them before handing them to the browser. During that time
  Wishsylva has not received the files yet, so it cannot show progress
  and the page appears frozen. Photos stored on the device (for example
  screenshots) import normally. Accepted as a known limitation for
  v1.0.0; mentioned in the README.
- Import responsiveness: each photo is decoded at full resolution on the
  main thread while its thumbnail and working copy are made. In desktop
  Chrome this blocks the page for about 75% of an import (longest pause
  0.15 s per 12 MP photo, 0.33 s per 48 MP photo; up to 1.6 s with 48 MP
  photos at 4× CPU slowdown). Accepted for v1.0.0; see "Possible future
  improvements".

## Possible future improvements (not in v1.0.0)

- Faster photo import with `createImageBitmap` (measured 2026-12-17 in
  desktop Chrome only; not measured in Safari or on a real iPhone):
  decoding straight to the thumbnail and working-copy sizes, with a
  runtime check that the browser honours the resize and EXIF orientation
  options and a fallback to the current method, cut main-thread blocking
  by 55–80%. Trade-offs that kept it out of v1.0.0: peak memory 30–45%
  higher with 48 MP photos, slightly lower thumbnail quality (a direct
  canvas downscale of the working copy caused heavy moiré; halving in
  steps fixed most of it), about 150 more lines of image code, and either
  slower imports (two decodes per photo) or the stepped thumbnail
  downscale (one decode). Exports were byte-identical in all variants.
  The patches, tests and raw results are kept in a private archive
  outside the repository. Measure on a real iPhone before adopting.
