import { useState } from 'react';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import type { DeviceProfile } from '../../core/devices/types';
import DevicePickerDialog from './DevicePickerDialog';

interface DeviceSelectorProps {
    /** Undefined until the user chooses (new projects have no default). */
    readonly selected: DeviceProfile | undefined;
    readonly onSelect: (deviceId: string) => void;
    /** Shown under the selection, e.g. after the screen size changed. */
    readonly notice?: string | null;
}

/**
 * The chosen phone and its wallpaper size, with a button that opens the
 * device picker. Compact on purpose: the full list lives in the dialog.
 */
export default function DeviceSelector(props: DeviceSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const { selected } = props;

    return (
        <div className="space-y-3">
            <div
                className={`flex items-center gap-3 p-3 ${selected ? 'pixel-frame-active' : 'pixel-frame-quiet'}`}
            >
                <Icon
                    name="phone"
                    scale={3}
                    className="shrink-0 text-starlight"
                />
                <div className="min-w-0 flex-1">
                    {selected ? (
                        <>
                            <p className="font-semibold">
                                {selected.displayName}
                            </p>
                            <p className="text-sm text-mist">
                                Wallpaper {selected.resolution.width} ×{' '}
                                {selected.resolution.height} px
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="font-semibold">No phone chosen yet</p>
                            <p className="text-sm text-mist">
                                The wallpaper is made at your phone&apos;s exact
                                screen size.
                            </p>
                        </>
                    )}
                </div>
            </div>
            <Button
                variant={selected ? 'secondary' : 'primary'}
                icon="phone"
                onClick={() => setIsOpen(true)}
                className="w-full"
            >
                {selected ? 'Change phone' : 'Choose your phone'}
            </Button>
            {props.notice && (
                <p role="status" className="text-sm text-glow">
                    {props.notice}
                </p>
            )}
            {isOpen && (
                <DevicePickerDialog
                    current={selected}
                    onSelect={(id) => {
                        setIsOpen(false);
                        props.onSelect(id);
                    }}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </div>
    );
}
