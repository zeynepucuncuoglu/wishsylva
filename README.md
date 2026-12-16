# Wishsylva

_Where your dreams take root._

A browser-based vision board and wallpaper maker. Make your dreams your
wallpaper.

Add the photos that represent your goals, arrange them on a life-size
phone screen, and export a wallpaper at the phone's exact resolution.
Wishsylva runs in the browser, with no accounts; photos are processed and
saved in the browser rather than sent to a server.

## Features

- **Add photos:** up to 50 at a time, up to 20 MB each, using any format
  your browser can open (JPEG, PNG, WebP and others; see
  [HEIC photos](#heic-photos)).
- **Arrange them on the phone screen:** drag photos to move them, and use
  the handles to resize and rotate them, by mouse or touch. New photos are
  scattered around the phone, ready to drag in.
- **Edit:** crop (keeping the photo's shape or to a preset aspect ratio), duplicate and
  delete photos, and change their stacking order (Front, Raise, Lower,
  Back).
- **Undo and redo:** the last 50 steps, for the current session.
- **Zoom and fit:** zoom with the controls, the mouse wheel or a pinch,
  pan around the workspace, or fit everything to the screen.
- **Autosave:** projects are saved automatically in this browser. Several
  projects can be kept, reopened and deleted under "Saved projects".
- **Export:** creates a PNG at the device's full resolution from the
  original photos. Download it, or share it where the browser supports
  sharing files.

### Supported devices

Choose your phone before creating a board; the wallpaper is made at its
exact screen resolution. The list covers 116 models, each checked against
the manufacturer's published specifications (the source is cited in
`src/core/devices/profiles/`):

- **Apple:** iPhone 11 to iPhone 18 Pro Max, including mini, Plus, Air,
  16e, 17e and iPhone SE (3rd generation).
- **Samsung Galaxy:** S21 to S26 (including FE, Edge, Plus and Ultra),
  A05 to A57 5G, Z Flip4 to Z Flip8, and the Z Fold7 cover screen.
- **Google Pixel:** Pixel 7 to Pixel 11 (including a, Pro and Pro XL) and
  the outer screens of Pixel 9 Pro Fold to Pixel 11 Pro Fold.
- **Xiaomi, Redmi, POCO:** Xiaomi 15, 15 Ultra, 15T, 15T Pro and 17;
  Redmi Note 14, Note 14 Pro 5G and Note 15; POCO F7, X7 and X7 Pro.
- **OnePlus:** 13, 13R, 15 and 15R.

Phones that are not listed can use **Custom size**: enter the screen
resolution in pixels (portrait or square, 320–4096 px per side, height at
most 3× the width, up to 8.4 megapixels).

Foldable inner screens are not listed: set them with Custom size. The
notch, Dynamic Island, camera hole and Home button drawn in the editor are
approximate guides and never appear in the exported wallpaper.

Changing the phone keeps every photo where it is (nothing is moved,
cropped or resized); review the layout after switching between screen
sizes.

When you set the wallpaper, the phone's operating system may crop, scale
or shift it (for example for the clock, widgets, parallax or a different
home-screen layout). Keep important photos away from the very top and
bottom of the screen.

## How photos and projects are handled

- Photos are decoded, resized and rendered in the browser with its own
  image decoders and canvas. The app makes no network requests with photos
  or project data.
- Projects are stored in the browser's IndexedDB for this website: the
  original photo files, smaller working copies and previews, and the
  placement of every photo. The app asks the browser for persistent
  storage, but the browser may still delete the data, for example when
  the device is low on space or, in Safari, after seven days of Safari use
  without interaction with the site (not expected for home-screen apps).
  Export wallpapers you want to keep.
- No cookies, analytics, advertising or tracking, and no third-party
  requests: the font and all assets are served with the app. The hosting
  provider (Cloudflare) processes connection data; support emails go to a
  Gmail mailbox. The privacy policy covers both.

The in-app privacy policy (`/privacy`) describes this for users,
including its limits: for example, saved projects are not encrypted by
Wishsylva and can be opened by anyone who uses the same browser profile.
Wishsylva is a small hobby project and makes no promise that data stored
in the browser is secure.

## Technology

- [React](https://react.dev) 19 and [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) for development and production builds
- [Konva](https://konvajs.org) and react-konva for the editor canvas
- [React Router](https://reactrouter.com) for the routes
- [Tailwind CSS](https://tailwindcss.com) 4 for styling
- [Vitest](https://vitest.dev) for tests, with fake-indexeddb for the
  storage layer
- Pixelify Sans font (SIL Open Font License), self-hosted

The source is grouped by layer:

| Folder               | Contents                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `src/core/`          | Framework-free logic: geometry, placements, history, export planning, stored-data records |
| `src/features/`      | React features: photos, editor, export, persistence, history, legal pages, recovery       |
| `src/components/ui/` | Shared pixel-art UI components                                                            |
| `src/pages/`         | Route pages                                                                               |

## Getting started

Requires Node.js 24 (see `.nvmrc`) and npm.

```sh
npm ci        # install the exact dependency versions from package-lock.json
npm run dev   # start the development server
```

## Checks, tests and production build

```sh
npm run format:check   # Prettier
npm run lint           # ESLint
npx tsc -b             # TypeScript (also part of npm run build)
npm run test:run       # Vitest, once (npm test watches)
npm run build          # type-check and build into dist/
npm run preview        # serve dist/ locally
```

The automated tests cover the core logic, the storage layer, autosave,
image processing and wallpaper rendering. React components are checked
manually. RELEASE_CHECKLIST.md and DEVICE_TESTING.md list the checks to
run before a release.

## Deployment

`dist/` is a static site. `public/_headers` configures Cloudflare Pages:
security headers, including a Content Security Policy, and long-term
caching for the hashed files in `/assets/`. Pages serves `index.html` for
unknown paths, which is how the app's routes work, as long as the site has
no top-level `404.html`. On another host, configure the same SPA fallback
and headers.

## Browser support

The build targets Safari and iOS Safari 16.4+, Chrome and Edge 111+, and
Firefox 128+ (Tailwind CSS 4 needs these versions). The app also needs
IndexedDB to save projects. In private windows where it is unavailable,
the app still works but warns that nothing is saved.

Testing so far has been in current desktop Chrome. Real-device testing on
iOS Safari, Android Chrome, desktop Safari and Firefox is still to be done
(see DEVICE_TESTING.md).

## HEIC photos

Wishsylva does not include a HEIC decoder. HEIC/HEIF photos (the default
iPhone camera format) work only in browsers that can decode them natively,
such as Safari on recent Apple devices. In other browsers, Wishsylva
recognizes the file and asks the user to open Wishsylva in Safari or to
save the photo as JPEG first. iPhones usually convert photos to JPEG when
sharing them, or when the camera format is set to "Most Compatible".

## Photos stored in iCloud

On iPhone, photos that are stored only in iCloud are downloaded by iOS
before the browser receives them. Until that finishes, Wishsylva cannot
show any progress, so the page may look frozen for a while, especially
with many photos or a slow connection. Photos already stored on the
device import straight away.

## Accessibility

Accessibility work so far covers keyboard focus, labelled controls,
dialog focus handling, reduced-motion support and color contrast. Known
limitations:

- The editor canvas is pointer and touch only: photos cannot be selected,
  moved, resized or rotated with the keyboard.
- The photos on the canvas are not exposed to screen readers.

Feedback on these limitations is welcome.

## Contributing

Issues and pull requests are welcome. Please:

1. Open an issue first for anything larger than a small fix, so the
   approach can be agreed on.
2. Keep Wishsylva browser-only: no analytics, tracking, external services
   or uploads of user data.
3. Avoid new dependencies unless they are clearly needed; new runtime
   dependencies must have a license compatible with the project license
   and be added to the license page (`src/features/legal/thirdPartyNotices.ts`
   and `public/legal/`).
4. Run `npm run format:check`, `npm run lint`, `npm run test:run` and
   `npm run build` before opening a pull request, and add tests for
   changes to logic in `src/core/` and the storage layer.
5. Stored-data changes need a schema version bump and a migration; see
   RELEASE_CHECKLIST.md.

## Contact

Wishsylva is free, with no advertisements, analytics or accounts. It is
developed by ZezeBuilds, the public pseudonym of an individual developer
in Türkiye (not a company).
Questions, privacy requests and support: zezebuilds@gmail.com. Please
report security vulnerabilities privately, as described in
[SECURITY.md](SECURITY.md).

## License

Copyright © 2026 ZezeBuilds (pseudonym of the individual developer).

The Wishsylva source code is licensed under the GNU General Public License,
version 3 only (GPL-3.0-only). See [LICENSE](LICENSE) for the full text.

The forest background (`src/assets/backgrounds/forest-night.webp`) is an
AI-generated image created using ChatGPT. It is not covered by the GPL;
it has its own terms in [ARTWORK-TERMS.md](ARTWORK-TERMS.md), which allow
it to be used, copied, modified and distributed as part of Wishsylva and
works based on it. No exclusive copyright is claimed in it, and no
guarantee is given that it is free of third-party rights.

Third-party software, the font and their licenses are listed in
THIRD_PARTY_NOTICES.md and on the app's license page (`/licenses`).
