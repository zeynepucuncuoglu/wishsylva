# Third-party notices

Software and assets from third parties that are distributed with
Wishsylva's production build. The same list is shown to users on the
app's license page (`/licenses`). Full license texts are served with the
app from `/legal/`; the files live in `public/legal/` and are copied
unmodified from each package.

The list and the files are checked against the installed packages by
`src/features/legal/thirdPartyNotices.test.ts`. RELEASE_CHECKLIST.md
describes how to confirm which packages the bundle contains.

Development tools (Vite, TypeScript, ESLint, Prettier, Vitest and others)
are not distributed with the app and are not listed.

## JavaScript and CSS libraries (MIT License)

| Package          | Version | Copyright                                                                                                                                | License text                                |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| react            | 19.3.1  | Copyright (c) Meta Platforms, Inc. and affiliates.                                                                                       | `public/legal/react-LICENSE.txt`            |
| react-dom        | 19.3.1  | Copyright (c) Meta Platforms, Inc. and affiliates.                                                                                       | `public/legal/react-dom-LICENSE.txt`        |
| scheduler        | 0.28.0  | Copyright (c) Meta Platforms, Inc. and affiliates.                                                                                       | `public/legal/scheduler-LICENSE.txt`        |
| react-reconciler | 0.34.0  | Copyright (c) Meta Platforms, Inc. and affiliates.                                                                                       | `public/legal/react-reconciler-LICENSE.txt` |
| react-router     | 8.5.3   | Copyright (c) React Training LLC 2015-2019; Copyright (c) Remix Software Inc. 2020-2021; Copyright (c) Shopify Inc. 2022-2023            | `public/legal/react-router-LICENSE.txt`     |
| konva            | 10.11.0 | Original work Copyright (C) 2011 - 2013 by Eric Rowell (KineticJS); Modified work Copyright (C) 2014 - present by Anton Lavrenov (Konva) | `public/legal/konva-LICENSE.txt`            |
| react-konva      | 19.3.2  | Copyright (c) 2017 Anton Lavrenov                                                                                                        | `public/legal/react-konva-LICENSE.txt`      |
| its-fine         | 2.1.1   | Copyright (c) 2022-2025 Poimandres                                                                                                       | `public/legal/its-fine-LICENSE.txt`         |
| tailwindcss      | 4.3.5   | Copyright (c) Tailwind Labs, Inc.                                                                                                        | `public/legal/tailwindcss-LICENSE.txt`      |

scheduler, react-reconciler and its-fine are bundled as dependencies of
react-dom and react-konva. Tailwind CSS's base styles are compiled into
the app's stylesheet.

## Fonts

### Pixelify Sans

- Use: pixel display font for panel headings, buttons and editor tool labels.
- Files: `src/assets/fonts/PixelifySans-latin-wght.woff2` (variable font,
  weights 400–700, Latin subset), taken unmodified from the Fontsource
  package `@fontsource-variable/pixelify-sans` 5.3.1.
- Copyright 2021 The Pixelify Sans Project Authors
  (https://github.com/eifetx/Pixelify-Sans).
- License: SIL Open Font License, Version 1.1. The full text ships with the
  app at `/legal/PixelifySans-OFL.txt` and is kept next to the font at
  `src/assets/fonts/PixelifySans-OFL.txt`. The font may be bundled with
  software but not sold on its own, and a modified version may not use the
  name "Pixelify Sans". The OFL covers the font only, not the rest of
  Wishsylva.

## Artwork

- Pixel icons, frames, sprigs, the loader and the favicon are drawn in code
  for Wishsylva (`src/components/ui/Icon.tsx`, `PixelArt.tsx`,
  `src/index.css`, `public/favicon.svg`).
- Forest background (`src/assets/backgrounds/forest-night.webp`): an
  AI-generated image created using ChatGPT for this project. No exclusive
  copyright is claimed in it, and no guarantee is given that it is free of
  third-party rights. It is not covered by the source code license
  (GPL-3.0-only). Its terms: [TO BE PROVIDED: artwork license terms].
