# AGENTS.md

Guidance for coding agents working on Wishsylva. Read the actual
implementation before making architectural assumptions. The project is in
final release preparation: prefer stability, correctness, privacy and
shipping over refactoring or new features.

## What it is

A free, open-source, browser-only vision board wallpaper maker. Users add
photos, choose their phone (or a custom size), arrange photos on a virtual
phone screen and export a PNG at the device's exact physical resolution.

React 19 + TypeScript, Vite, Tailwind CSS 4, Konva/react-konva, React
Router, Vitest (+ fake-indexeddb), IndexedDB. No backend, database server,
accounts, analytics, advertising, tracking or third-party requests.

## Layout

| Folder               | Contents                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `src/core/`          | Framework-free logic: devices, coordinates, placements, history, export planning, persistence records, image rules |
| `src/core/devices/`  | Device registry (`registry.ts`), per-brand profiles (`profiles/`), frames, decorations, custom sizes, search       |
| `src/features/`      | React features: photos, editor, export, persistence, history, legal, recovery, welcome (device picker)             |
| `src/components/ui/` | Shared pixel-art UI components                                                                                     |
| `src/pages/`         | Route pages (welcome, lazy-loaded editor, privacy, licenses)                                                       |
| `public/`            | `_headers` (Cloudflare Pages), favicon, `legal/` licence texts                                                     |

## Architectural invariants

- Photos are processed locally, sequentially. Originals are preserved;
  optimized working copies and thumbnails are derived from them.
- Assets and placements are separate models. Placement coordinates are
  device-relative (one unit = screen width).
- Export renders full-resolution sources onto a canvas of exactly the
  device resolution. The device frame, cutouts (notch, Dynamic Island,
  camera hole, Home button), background and editor controls never appear
  in the export.
- Autosave to IndexedDB with multiple saved projects and cross-tab revision
  conflict protection. Rapid consecutive edits must never overwrite each
  other's board changes or undo history.
- Undo/redo is session-only, 50 steps, one step per completed gesture.
- Raise/Lower move past the nearest overlapping photo; they are disabled
  when they would have no effect.
- Storage identifiers predate the Wishsylva name and must never be renamed:
  the IndexedDB database `vision-board-maker`, its stores, index and keys
  (`src/features/persistence/database.ts`). Renaming them would hide every
  saved project.
- Stored-data changes require bumping `CURRENT_SCHEMA_VERSION` and adding a
  migration in `src/core/persistence/records.ts`, with a test that opens
  data from the previous version. Never rewrite records in place.

## Devices

- Every registry profile cites an official manufacturer source. Never
  invent or estimate a resolution; if it cannot be verified from an
  official source, leave the device out (users can choose Custom size).
- Profile IDs are stored in projects: never rename or remove one. The
  `iphone-12` profile (1170 × 2532) must keep its ID and values.
- New projects have no device until the user chooses one; no silent
  default.
- Custom sizes are stored as `custom-<w>x<h>` and validated on input and on
  load: 320–4096 px per side, portrait or square, height ≤ 3 × width,
  ≤ 8.4 MP. These limits are not a guarantee of memory safety.
- Changing the device keeps placement coordinates unchanged and tells the
  user to review the layout. Never rearrange saved placements.
- Frames and decorations are approximate, editor-only visual guides.

## HEIC

HEIC/HEIF is decoded only natively by the browser. Do not add heic-to,
libheif, libde265, any HEVC decoder or WebAssembly decoder (pending patent
licensing questions). Unsupported HEIC files must get an actionable error
message, and saved projects with HEIC-derived assets must keep working.

## Messaging

Wishsylva is a small, independent hobby project. Describe it as a
creative tool: "A browser-based vision board and wallpaper maker. Make
your dreams your wallpaper." Do not market it as privacy-first, highly
secure or completely private, and do not promise that photos or data are
safe, protected or secure. State verified technical behaviour factually
and narrowly, and keep the privacy disclosures, security measures and
documented limitations.

## Design

Approved Enchanted Forest / retro pixel-art theme. Do not redesign.
Palette: midnight `#061B28`, deep teal `#0D333C`, forest `#285D48`, moss
`#91B66B`, starlight `#E7D99A`. Pixelify Sans for buttons, panel headings
and toolbar labels; serif for logo and hero headline; system font for body
text. Respect reduced motion. No pink, purple, cats, furniture or unrelated
decorations. Never pixelate user photos.

## Dependencies and licences

Avoid new dependencies. Any new runtime dependency needs a compatible
licence, an entry in `src/features/legal/thirdPartyNotices.ts`, its licence
text in `public/legal/`, and an update to `THIRD_PARTY_NOTICES.md` (the
notices test checks these against the lockfile). The source code is
GPL-3.0-only (`LICENSE`, unmodified GNU text; the app serves an identical
copy at `public/legal/GPL-3.0.txt`, checked by a test). The forest background is
AI-generated artwork with separate terms (`ARTWORK-TERMS.md`): never
describe it as covered by the GPL or claim exclusive copyright in it.
ZezeBuilds is the individual developer's public pseudonym, not a company
or legal entity: never present it as one. The developer's legal name
appears only as the operator identification in the privacy policy
(`operatorIdentification` in `src/features/legal/siteInfo.ts`, approved by
the developer); never add it anywhere else in the repository or the app. `public/legal/ARTWORK-TERMS.txt`
must stay an identical copy of `ARTWORK-TERMS.md` (checked by a test).

## Commands

Node.js 24 (`.nvmrc`), npm.

```sh
npm ci
npm run dev
npm run format:check
npm run lint
npx tsc -b
npm run test:run
npm run build
```

## Verification before reporting work as done

1. Run format check, lint, type check, tests and build; report the actual
   results, including failures.
2. Add or update tests for changes to `src/core/` and the storage layer.
3. For bundle changes, run the bundle checks in `RELEASE_CHECKLIST.md` (no
   `.wasm`, no source maps, no HEIC/HEVC decoder in `dist/`).
4. UI changes are not covered by automated tests: state what was checked
   manually and what was not. `DEVICE_TESTING.md` lists real-device checks.

## Rules

- Never fabricate specifications, test results, documentation or citations.
- Do not claim full WCAG compliance: canvas keyboard editing and screen
  reader access to canvas content are documented limitations.
- Do not commit, push, publish or deploy without explicit approval.
- Never deploy a build made with `--sourcemap` (maps contain local paths).
- Keep private paths, personal details and secrets out of the repository.
