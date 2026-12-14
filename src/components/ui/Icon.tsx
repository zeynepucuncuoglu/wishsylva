/**
 * Original pixel icons, drawn on small grids ('#' = filled pixel) and
 * rendered as crisp SVG in currentColor. Decorative only: every control
 * that uses one also has a visible or accessible text label.
 */
const GRIDS = {
    sparkle: [
        '.....#.....',
        '.....#.....',
        '....###....',
        '....###....',
        '..#######..',
        '###########',
        '..#######..',
        '....###....',
        '....###....',
        '.....#.....',
        '.....#.....',
    ],
    folder: [
        '.####.......',
        '############',
        '#..........#',
        '############',
        '#..........#',
        '#..........#',
        '#..........#',
        '#..........#',
        '############',
    ],
    photo: [
        '############',
        '#..........#',
        '#.......##.#',
        '#........#.#',
        '#..........#',
        '#...#......#',
        '#..###...#.#',
        '#.#####.####',
        '############',
    ],
    phone: [
        '.######.',
        '#......#',
        '#..##..#',
        '#......#',
        '#......#',
        '#......#',
        '#......#',
        '#......#',
        '#......#',
        '#..##..#',
        '#......#',
        '.######.',
    ],
    undo: [
        '..#.........',
        '.##.........',
        '###########.',
        '.##........#',
        '..#........#',
        '...........#',
        '...........#',
        '.....######.',
    ],
    trash: [
        '...####...',
        '##########',
        '.#......#.',
        '.#.#..#.#.',
        '.#.#..#.#.',
        '.#.#..#.#.',
        '.#.#..#.#.',
        '.#......#.',
        '.########.',
    ],
    plus: [
        '...##...',
        '...##...',
        '...##...',
        '########',
        '########',
        '...##...',
        '...##...',
        '...##...',
    ],
    close: [
        '##....##',
        '###..###',
        '.######.',
        '..####..',
        '..####..',
        '.######.',
        '###..###',
        '##....##',
    ],
    crop: [
        '..#........',
        '..#........',
        '#########..',
        '..#.....#..',
        '..#.....#..',
        '..#.....#..',
        '..#.....#..',
        '..#.....#..',
        '..#########',
        '........#..',
        '........#..',
    ],
    duplicate: [
        '#######....',
        '#.....#....',
        '#.....#....',
        '#..########',
        '#..#......#',
        '#..#..#...#',
        '####.###..#',
        '...#..#...#',
        '...#......#',
        '...#......#',
        '...########',
    ],
    'layer-front': [
        '#########',
        '#########',
        '.........',
        '....#....',
        '...###...',
        '..#####..',
        '.#######.',
        '...###...',
        '...###...',
        '...###...',
    ],
    'layer-forward': [
        '....#....',
        '...###...',
        '..#####..',
        '.#######.',
        '#########',
        '...###...',
        '...###...',
        '...###...',
        '...###...',
    ],
    download: [
        '....##....',
        '....##....',
        '....##....',
        '.##.##.##.',
        '..######..',
        '...####...',
        '....##....',
        '..........',
        '##......##',
        '##########',
    ],
    'chevron-left': [
        '....##',
        '...##.',
        '..##..',
        '.##...',
        '##....',
        '##....',
        '.##...',
        '..##..',
        '...##.',
        '....##',
    ],
    minus: ['########', '########'],
    fit: [
        '###....###',
        '#........#',
        '#........#',
        '..........',
        '...####...',
        '...####...',
        '..........',
        '#........#',
        '#........#',
        '###....###',
    ],
} as const;

const MIRRORED = {
    redo: 'undo',
} as const;

/** Upside-down variants. */
const FLIPPED = {
    'layer-back': 'layer-front',
    'layer-backward': 'layer-forward',
} as const;

export type IconName =
    keyof typeof GRIDS | keyof typeof MIRRORED | keyof typeof FLIPPED;

function gridFor(name: IconName): readonly string[] {
    if (name in MIRRORED) {
        const source = GRIDS[MIRRORED[name as keyof typeof MIRRORED]];
        return source.map((row) => [...row].reverse().join(''));
    }
    if (name in FLIPPED) {
        return [...GRIDS[FLIPPED[name as keyof typeof FLIPPED]]].reverse();
    }
    return GRIDS[name as keyof typeof GRIDS];
}

/** One SVG path: a rectangle per horizontal run of filled pixels. */
function pathFor(grid: readonly string[]): string {
    let d = '';
    grid.forEach((row, y) => {
        let x = 0;
        while (x < row.length) {
            if (row[x] !== '#') {
                x++;
                continue;
            }
            const start = x;
            while (x < row.length && row[x] === '#') x++;
            d += `M${start} ${y}h${x - start}v1h${start - x}z`;
        }
    });
    return d;
}

const PATHS = new Map<IconName, { d: string; w: number; h: number }>();

function iconData(name: IconName) {
    let data = PATHS.get(name);
    if (data === undefined) {
        const grid = gridFor(name);
        data = { d: pathFor(grid), w: grid[0].length, h: grid.length };
        PATHS.set(name, data);
    }
    return data;
}

interface IconProps {
    readonly name: IconName;
    /** Pixels per grid cell; 2 keeps icons crisp at common sizes. */
    readonly scale?: number;
    readonly className?: string;
}

export default function Icon(props: IconProps) {
    const { d, w, h } = iconData(props.name);
    const scale = props.scale ?? 2;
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
            <path d={d} fill="currentColor" />
        </svg>
    );
}
