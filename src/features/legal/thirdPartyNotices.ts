/**
 * Third-party software and assets shipped in the production build. Each
 * entry's full license text is served from `public/legal/`, copied
 * unmodified from the package. thirdPartyNotices.test.ts checks the list
 * against the installed packages and those files; when the bundled
 * dependencies change, update this list (RELEASE_CHECKLIST.md explains how
 * to see which packages the bundle contains).
 */
export interface ThirdPartyNotice {
    readonly name: string;
    /** npm package name, or null for assets that are not packages. */
    readonly packageName: string | null;
    readonly version: string;
    readonly copyright: readonly string[];
    readonly license: string;
    /** Path of the full license text in the production build. */
    readonly licenseFile: string;
    readonly homepage: string;
}

export const MIT_PACKAGES: readonly ThirdPartyNotice[] = [
    {
        name: 'React',
        packageName: 'react',
        version: '19.3.1',
        copyright: ['Copyright (c) Meta Platforms, Inc. and affiliates.'],
        license: 'MIT',
        licenseFile: '/legal/react-LICENSE.txt',
        homepage: 'https://react.dev',
    },
    {
        name: 'React DOM',
        packageName: 'react-dom',
        version: '19.3.1',
        copyright: ['Copyright (c) Meta Platforms, Inc. and affiliates.'],
        license: 'MIT',
        licenseFile: '/legal/react-dom-LICENSE.txt',
        homepage: 'https://react.dev',
    },
    {
        name: 'Scheduler',
        packageName: 'scheduler',
        version: '0.28.0',
        copyright: ['Copyright (c) Meta Platforms, Inc. and affiliates.'],
        license: 'MIT',
        licenseFile: '/legal/scheduler-LICENSE.txt',
        homepage: 'https://react.dev',
    },
    {
        name: 'React Reconciler',
        packageName: 'react-reconciler',
        version: '0.34.0',
        copyright: ['Copyright (c) Meta Platforms, Inc. and affiliates.'],
        license: 'MIT',
        licenseFile: '/legal/react-reconciler-LICENSE.txt',
        homepage: 'https://react.dev',
    },
    {
        name: 'React Router',
        packageName: 'react-router',
        version: '8.5.3',
        copyright: [
            'Copyright (c) React Training LLC 2015-2019',
            'Copyright (c) Remix Software Inc. 2020-2021',
            'Copyright (c) Shopify Inc. 2022-2023',
        ],
        license: 'MIT',
        licenseFile: '/legal/react-router-LICENSE.txt',
        homepage: 'https://reactrouter.com',
    },
    {
        name: 'Konva',
        packageName: 'konva',
        version: '10.11.0',
        copyright: [
            'Original work Copyright (C) 2011 - 2013 by Eric Rowell (KineticJS)',
            'Modified work Copyright (C) 2014 - present by Anton Lavrenov (Konva)',
        ],
        license: 'MIT',
        licenseFile: '/legal/konva-LICENSE.txt',
        homepage: 'https://konvajs.org',
    },
    {
        name: 'react-konva',
        packageName: 'react-konva',
        version: '19.3.2',
        copyright: ['Copyright (c) 2017 Anton Lavrenov'],
        license: 'MIT',
        licenseFile: '/legal/react-konva-LICENSE.txt',
        homepage: 'https://konvajs.org',
    },
    {
        name: 'its-fine',
        packageName: 'its-fine',
        version: '2.1.1',
        copyright: ['Copyright (c) 2022-2025 Poimandres'],
        license: 'MIT',
        licenseFile: '/legal/its-fine-LICENSE.txt',
        homepage: 'https://github.com/pmndrs/its-fine',
    },
    {
        // Its base styles (preflight) are compiled into the app's CSS.
        name: 'Tailwind CSS',
        packageName: 'tailwindcss',
        version: '4.3.5',
        copyright: ['Copyright (c) Tailwind Labs, Inc.'],
        license: 'MIT',
        licenseFile: '/legal/tailwindcss-LICENSE.txt',
        homepage: 'https://tailwindcss.com',
    },
];

export const PIXELIFY_SANS: ThirdPartyNotice = {
    name: 'Pixelify Sans (font)',
    packageName: null,
    version: '5.3.1 (Fontsource)',
    copyright: [
        'Copyright 2021 The Pixelify Sans Project Authors (https://github.com/eifetx/Pixelify-Sans)',
    ],
    license: 'SIL Open Font License 1.1',
    licenseFile: '/legal/PixelifySans-OFL.txt',
    homepage: 'https://github.com/eifetx/Pixelify-Sans',
};
