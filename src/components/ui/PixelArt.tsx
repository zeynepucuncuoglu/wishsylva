/**
 * Original multi-colour pixel sprites for decoration (logo frame, upload
 * illustration, dividers). Each character is one pixel; '.' is empty.
 * Purely decorative: always aria-hidden, never interactive, never part of
 * the board or the exported wallpaper.
 */
const PALETTE: Readonly<Record<string, string>> = {
    k: '#061b28', // midnight outline
    s: '#1c4b57', // night sky
    S: '#163f4b', // deeper sky (back photo)
    n: '#6f9a72', // sage peak
    f: '#285d48', // forest
    m: '#3f7a58', // mountain
    g: '#91b66b', // moss
    h: '#a9cc80', // moss highlight
    t: '#5e8a6e', // stem
    w: '#e7d99a', // starlight
    y: '#e9c46a', // glow
};

const DIVIDER_LINE = 'g'.repeat(25);
const DIVIDER_GEM = `${'.'.repeat(28)}y${'.'.repeat(28)}`;

const SPRITES = {
    upload: [
        '...............................kkkkkkkkk....................',
        '......................kkkkkkkkkwwwwwwwwk....................',
        '............kkkkkkkkkkwwwwwwwwwwwwwwwwwk............w.......',
        '............kwwwwwwwwwwwwwwwsssssssssswk............w.......',
        '............kwwwwwwssssssssssssssssssswk..........wwwww.....',
        '......w.....kwwsssssssssssssssswwwswsswk............w.......',
        '......w.....kwwssssswssssssssswwsssssswwk...........w.......',
        '.....www.....kwsssssssssnssssswssssssswwk...................',
        '...wwwwwww...kwssssssssnnnsssswssssssswwkkkkkkk.............',
        '.....www.....kwsssssssnnnnnssswwmssssswwkwwwwwwkkkk......w..',
        '......w......kwwssssnnnnnnnnnsswwwsssswwkSwwwwwwwwk.....www.',
        '......w......kwwsssnnnnnnnnnnnmmmmmssswwkSSSSSSSwwk......w..',
        '.............kwwssnnnnnnnnnnnnnmmmmmmswwkSSSSSSSwwk.........',
        '.............kwwnnnnnnnnnnnnnnnnnmmmmmswkSSSSSSSwk..........',
        '..w..........kwwnnnnnnnnnnnnnnnnnnmmmmmwkSSSSSSSwk..........',
        '..w..........kwwggnnngggnnngggnnngggmmmwkSSSSSSwwk..........',
        'wwwww........kwwgggggggggggggggggggggggwwkSSSSSwwk..........',
        '..w...........kwgggggggggggggggggggggggwwkSSSSSwwk.w........',
        '..w......w....kwgggggggggggggggggggwwwwwwkSSSSSwwk.w........',
        '........www...kwggggggggggwwwwwwwwwwwwwwwkSSSSSwwkwww.......',
        '.........w....kwwwwwwwwwwwwwwwwwkkkkkkkkkkSSSSSwwwwwwww.....',
        '..............kwwwwwwwwkkkkkkkkkwwwwwwwwwwwwSSSwk.www.......',
        '..............kkkkkkkkk.........kkkkkkkwwwwwwwwwk..w........',
        '.......................................kkkkkkkwwk..w........',
        '..............................................kkk...........',
    ],
    sprig: [
        '..........gg..gg..........',
        '.......gg..gh..gh..gg.....',
        '....gg..gh..gh..gh..gh....',
        '.gg..gh..gh..gh..gh..gh...',
        '..gh..gh..gh..gh..gh..gh..',
        'gttttttttttttttttttttttttt',
        '..fg..fg..fg..fg..fg..fg..',
        '.ff..fg..fg..fg..fg..fg...',
        '....ff..fg..fg..fg..fg....',
        '.......ff..fg..fg..ff.....',
        '..........ff..ff..........',
    ],
    divider: [
        DIVIDER_GEM,
        `f${DIVIDER_LINE}.yyy.${DIVIDER_LINE}f`,
        DIVIDER_GEM,
    ],
} satisfies Record<string, readonly string[]>;

export type SpriteName = keyof typeof SPRITES;

interface SpriteData {
    readonly paths: ReadonlyArray<{ fill: string; d: string }>;
    readonly w: number;
    readonly h: number;
}

const CACHE = new Map<string, SpriteData>();

function spriteData(name: SpriteName, mirrored: boolean): SpriteData {
    const key = `${name}:${mirrored}`;
    let data = CACHE.get(key);
    if (data === undefined) {
        const rows = SPRITES[name].map((row) =>
            mirrored ? [...row].reverse().join('') : row,
        );
        const byColor = new Map<string, string>();
        rows.forEach((row, y) => {
            let x = 0;
            while (x < row.length) {
                const c = row[x];
                if (c === '.') {
                    x++;
                    continue;
                }
                const start = x;
                while (x < row.length && row[x] === c) x++;
                byColor.set(
                    c,
                    (byColor.get(c) ?? '') +
                        `M${start} ${y}h${x - start}v1h${start - x}z`,
                );
            }
        });
        data = {
            paths: [...byColor].map(([c, d]) => {
                const fill = PALETTE[c];
                if (fill === undefined) {
                    throw new Error(`Unknown sprite colour "${c}"`);
                }
                return { fill, d };
            }),
            w: rows[0].length,
            h: rows.length,
        };
        CACHE.set(key, data);
    }
    return data;
}

interface PixelArtProps {
    readonly name: SpriteName;
    /** CSS pixels per art pixel. */
    readonly scale?: number;
    readonly mirrored?: boolean;
    readonly className?: string;
}

export default function PixelArt(props: PixelArtProps) {
    const { paths, w, h } = spriteData(props.name, props.mirrored === true);
    const scale = props.scale ?? 3;
    return (
        <svg
            aria-hidden="true"
            focusable="false"
            width={w * scale}
            height={h * scale}
            viewBox={`0 0 ${w} ${h}`}
            shapeRendering="crispEdges"
            className={props.className}
        >
            {paths.map((path) => (
                <path key={path.fill} d={path.d} fill={path.fill} />
            ))}
        </svg>
    );
}
