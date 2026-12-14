import {
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type FormEvent,
} from 'react';
import Button from '../../components/ui/Button';
import PixelDialog from '../../components/ui/PixelDialog';
import {
    CUSTOM_MAX_ASPECT,
    CUSTOM_MAX_PIXELS,
    CUSTOM_MAX_SIDE_PX,
    CUSTOM_MIN_SIDE_PX,
    customDeviceId,
    describeCustomSizeProblem,
    validateCustomSize,
} from '../../core/devices/custom';
import { deviceBrands } from '../../core/devices/registry';
import { searchDevices } from '../../core/devices/search';
import type { DeviceBrand, DeviceProfile } from '../../core/devices/types';

type BrandFilter = 'all' | DeviceBrand;

const FILTERS: ReadonlyArray<{
    readonly value: BrandFilter;
    readonly label: string;
}> = [
    { value: 'all', label: 'All' },
    { value: 'apple', label: 'iPhone' },
    { value: 'samsung', label: 'Galaxy' },
    { value: 'google', label: 'Pixel' },
    { value: 'xiaomi', label: 'Xiaomi' },
    { value: 'oneplus', label: 'OnePlus' },
    { value: 'custom', label: 'Custom size' },
];

const INPUT_CLASS =
    'w-full min-h-11 border-2 border-pine bg-midnight px-3 py-2 text-starlight placeholder:text-mist/70';

interface DevicePickerDialogProps {
    readonly current: DeviceProfile | undefined;
    readonly onSelect: (deviceId: string) => void;
    readonly onClose: () => void;
}

/**
 * Choosing the phone: search across brands, filter by brand, pick from a
 * radio list, or enter a custom size. Nothing changes until the user
 * confirms with "Use this device".
 */
export default function DevicePickerDialog(props: DevicePickerDialogProps) {
    const { current } = props;
    const isCurrentCustom = current?.brand === 'custom';
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<BrandFilter>(
        isCurrentCustom ? 'custom' : 'all',
    );
    const [pendingId, setPendingId] = useState<string | undefined>(
        isCurrentCustom ? undefined : current?.id,
    );
    const [customWidth, setCustomWidth] = useState(
        isCurrentCustom ? String(current.resolution.width) : '',
    );
    const [customHeight, setCustomHeight] = useState(
        isCurrentCustom ? String(current.resolution.height) : '',
    );
    const [customError, setCustomError] = useState<string | null>(null);

    const ids = {
        search: useId(),
        list: useId(),
        empty: useId(),
        width: useId(),
        height: useId(),
        customHelp: useId(),
        customError: useId(),
        radios: useId(),
    };

    const groups = useMemo(() => {
        const brandGroups =
            filter === 'all'
                ? deviceBrands
                : deviceBrands.filter((group) => group.brand === filter);
        return searchDevices(brandGroups, query);
    }, [filter, query]);

    // Bring the selected device into view when the dialog opens.
    const selectedRowRef = useRef<HTMLLabelElement | null>(null);
    useEffect(() => {
        selectedRowRef.current?.scrollIntoView({ block: 'nearest' });
    }, []);

    const isCustom = filter === 'custom';
    const canSubmit = isCustom
        ? customWidth !== '' && customHeight !== ''
        : pendingId !== undefined;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (isCustom) {
            const size = {
                width: Number(customWidth),
                height: Number(customHeight),
            };
            const problem = validateCustomSize(size);
            if (problem !== null) {
                setCustomError(describeCustomSizeProblem(problem));
                return;
            }
            props.onSelect(customDeviceId(size));
            return;
        }
        if (pendingId !== undefined) {
            props.onSelect(pendingId);
        }
    };

    return (
        <PixelDialog
            title="Choose your phone"
            onClose={props.onClose}
            layout="fill"
        >
            {/* Only the device list grows and scrolls; the filters, search,
                hint and buttons keep their size and stay in view. */}
            <form
                onSubmit={handleSubmit}
                noValidate
                className="flex min-h-0 flex-auto flex-col gap-3"
            >
                <fieldset className="shrink-0">
                    <legend className="mb-1 text-sm text-mist">Brand</legend>
                    <div className="flex flex-wrap gap-1.5">
                        {FILTERS.map((option) => (
                            <label
                                key={option.value}
                                className={`pixel-frame-sm flex min-h-11 cursor-pointer items-center px-2.5 font-pixel text-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-starlight ${
                                    filter === option.value
                                        ? 'pixel-frame-active'
                                        : 'pixel-frame-quiet hover:brightness-125'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name={`${ids.radios}-brand`}
                                    value={option.value}
                                    checked={filter === option.value}
                                    onChange={() => {
                                        setFilter(option.value);
                                        setCustomError(null);
                                    }}
                                    className="sr-only"
                                />
                                {option.label}
                            </label>
                        ))}
                    </div>
                </fieldset>

                {isCustom ? (
                    <fieldset className="shrink-0 space-y-3">
                        <legend className="sr-only">Custom size</legend>
                        <p id={ids.customHelp} className="text-sm text-mist">
                            Enter your phone&apos;s screen resolution in pixels,
                            as listed in its specifications. Portrait or square,
                            each side {CUSTOM_MIN_SIDE_PX}–{CUSTOM_MAX_SIDE_PX}{' '}
                            px, height at most {CUSTOM_MAX_ASPECT}× the width,
                            up to {(CUSTOM_MAX_PIXELS / 1_000_000).toFixed(1)}{' '}
                            megapixels.
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label
                                    htmlFor={ids.width}
                                    className="mb-1 block text-sm font-semibold"
                                >
                                    Width (px)
                                </label>
                                <input
                                    id={ids.width}
                                    type="number"
                                    inputMode="numeric"
                                    min={CUSTOM_MIN_SIDE_PX}
                                    max={CUSTOM_MAX_SIDE_PX}
                                    step={1}
                                    value={customWidth}
                                    onChange={(event) => {
                                        setCustomWidth(event.target.value);
                                        setCustomError(null);
                                    }}
                                    aria-describedby={`${ids.customHelp} ${ids.customError}`}
                                    aria-invalid={customError !== null}
                                    className={INPUT_CLASS}
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor={ids.height}
                                    className="mb-1 block text-sm font-semibold"
                                >
                                    Height (px)
                                </label>
                                <input
                                    id={ids.height}
                                    type="number"
                                    inputMode="numeric"
                                    min={CUSTOM_MIN_SIDE_PX}
                                    max={CUSTOM_MAX_SIDE_PX}
                                    step={1}
                                    value={customHeight}
                                    onChange={(event) => {
                                        setCustomHeight(event.target.value);
                                        setCustomError(null);
                                    }}
                                    aria-describedby={`${ids.customHelp} ${ids.customError}`}
                                    aria-invalid={customError !== null}
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>
                        <p
                            id={ids.customError}
                            role="alert"
                            className="min-h-6 text-sm text-ember"
                        >
                            {customError}
                        </p>
                    </fieldset>
                ) : (
                    <>
                        <div className="shrink-0">
                            <label
                                htmlFor={ids.search}
                                className="mb-1 block text-sm text-mist"
                            >
                                Search by model
                            </label>
                            <input
                                id={ids.search}
                                type="search"
                                autoComplete="off"
                                placeholder="e.g. 15 Pro, Pixel 9, S25"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                aria-controls={ids.list}
                                className={INPUT_CLASS}
                            />
                        </div>
                        {/* A div, not a fieldset: Chrome neither sizes a
                            fieldset's content as a flex child nor clips the
                            positioned children of a scrolling fieldset.
                            `relative` keeps the visually hidden radios
                            inside this scroll area, so they cannot stretch
                            the dialog. The group role and label replace the
                            fieldset and legend. */}
                        <div
                            id={ids.list}
                            role="group"
                            aria-label="Phone model"
                            className="relative min-h-32 flex-auto overflow-y-auto border-2 border-forest bg-midnight/40 px-1 pb-1"
                        >
                            {groups.length === 0 && (
                                <p
                                    id={ids.empty}
                                    className="p-3 text-sm text-mist"
                                >
                                    No phones match &ldquo;{query}&rdquo;. Try
                                    another name, or choose Custom size.
                                </p>
                            )}
                            {groups.map((group) => (
                                <div key={group.brand} className="mb-2">
                                    <h3 className="sticky top-0 z-10 bg-deep-teal px-2 py-1 font-pixel text-sm text-glow">
                                        {group.name}
                                    </h3>
                                    {group.devices.map((device) => {
                                        const selected =
                                            pendingId === device.id;
                                        return (
                                            <label
                                                key={device.id}
                                                ref={
                                                    selected
                                                        ? selectedRowRef
                                                        : undefined
                                                }
                                                className={`flex min-h-11 cursor-pointer items-center gap-3 px-2 py-1.5 has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-starlight ${
                                                    selected
                                                        ? 'bg-forest'
                                                        : 'hover:bg-forest/50'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name={`${ids.radios}-device`}
                                                    value={device.id}
                                                    checked={selected}
                                                    onChange={() =>
                                                        setPendingId(device.id)
                                                    }
                                                    className="sr-only"
                                                />
                                                <span
                                                    aria-hidden="true"
                                                    className="flex h-5 w-5 shrink-0 items-center justify-center border-2 border-starlight"
                                                >
                                                    {selected && (
                                                        <span className="h-2.5 w-2.5 bg-starlight" />
                                                    )}
                                                </span>
                                                <span className="flex-1">
                                                    {device.displayName}
                                                    {/* Separates name and size in the accessible name. */}
                                                    <span className="sr-only">
                                                        ,{' '}
                                                    </span>
                                                </span>
                                                <span className="text-sm text-mist">
                                                    {device.resolution.width} ×{' '}
                                                    {device.resolution.height}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                        <p className="shrink-0 text-sm text-mist">
                            Phone not listed? Choose Custom size and enter its
                            screen resolution.
                        </p>
                    </>
                )}

                <div className="flex shrink-0 flex-wrap justify-end gap-2 pt-1">
                    <Button onClick={props.onClose}>Cancel</Button>
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={!canSubmit}
                    >
                        Use this device
                    </Button>
                </div>
            </form>
        </PixelDialog>
    );
}
