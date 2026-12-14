import type { Ref } from 'react';
import Icon, { type IconName } from '../../components/ui/Icon';
import type { LayerDirection } from '../../core/placements/types';

interface EditorToolbarProps {
    readonly hasSelection: boolean;
    /** False when no photo overlaps the selection above / below it. */
    readonly canRaise: boolean;
    readonly canLower: boolean;
    readonly onReorder: (direction: LayerDirection) => void;
    readonly onCrop: () => void;
    readonly onDuplicate: () => void;
    readonly onDelete: () => void;
    readonly isLibraryOpen: boolean;
    readonly libraryId: string;
    readonly onToggleLibrary: () => void;
    /** The Photos toggle; focus returns here when the library closes. */
    readonly libraryButtonRef: Ref<HTMLButtonElement>;
}

const LAYER_ACTIONS: ReadonlyArray<{
    readonly direction: LayerDirection;
    readonly label: string;
    readonly short: string;
    readonly icon: IconName;
}> = [
    {
        direction: 'front',
        label: 'Front (bring to front)',
        short: 'Front',
        icon: 'layer-front',
    },
    {
        direction: 'forward',
        label: 'Raise (bring forward)',
        short: 'Raise',
        icon: 'layer-forward',
    },
    {
        direction: 'backward',
        label: 'Lower (send backward)',
        short: 'Lower',
        icon: 'layer-backward',
    },
    {
        direction: 'back',
        label: 'Back (send to back)',
        short: 'Back',
        icon: 'layer-back',
    },
];

/**
 * Compact editor tools: the photo library toggle and the actions for the
 * selected photo. A horizontal bar at the bottom on small screens, a
 * vertical rail on the left on large screens.
 */
export default function EditorToolbar({
    libraryButtonRef,
    ...props
}: EditorToolbarProps) {
    const disabled = !props.hasSelection;
    return (
        <div
            role="toolbar"
            aria-label="Editor tools"
            className="pixel-frame pixel-frame-sm pixel-shadow flex max-w-full items-stretch gap-0 overflow-x-auto lg:gap-0.5 lg:flex-col lg:overflow-visible"
        >
            <ToolButton
                ref={libraryButtonRef}
                icon="photo"
                label="Photos"
                aria-expanded={props.isLibraryOpen}
                aria-controls={props.libraryId}
                pressed={props.isLibraryOpen}
                onClick={props.onToggleLibrary}
            />
            <Separator />
            <ToolButton
                icon="crop"
                label="Crop"
                disabled={disabled}
                onClick={props.onCrop}
            />
            <ToolButton
                icon="duplicate"
                label="Copy"
                title="Duplicate"
                aria-label="Copy (duplicate)"
                disabled={disabled}
                onClick={props.onDuplicate}
            />
            <ToolButton
                icon="trash"
                label="Delete"
                danger
                disabled={disabled}
                onClick={props.onDelete}
            />
            <Separator />
            {LAYER_ACTIONS.map((action) => (
                <ToolButton
                    key={action.direction}
                    icon={action.icon}
                    label={action.short}
                    title={action.label}
                    aria-label={action.label}
                    disabled={
                        disabled ||
                        (action.direction === 'forward' && !props.canRaise) ||
                        (action.direction === 'backward' && !props.canLower)
                    }
                    onClick={() => props.onReorder(action.direction)}
                />
            ))}
        </div>
    );
}

function Separator() {
    return (
        <span
            aria-hidden="true"
            className="mx-0.5 my-2 w-0.5 shrink-0 bg-forest lg:mx-2 lg:my-1 lg:h-0.5 lg:w-auto"
        />
    );
}

interface ToolButtonProps {
    readonly ref?: Ref<HTMLButtonElement>;
    readonly icon: IconName;
    /** Visible label (also the accessible name unless aria-label is set). */
    readonly label: string;
    readonly title?: string;
    readonly 'aria-label'?: string;
    readonly 'aria-expanded'?: boolean;
    readonly 'aria-controls'?: string;
    readonly pressed?: boolean;
    readonly danger?: boolean;
    readonly disabled?: boolean;
    readonly onClick: () => void;
}

function ToolButton({ ref, ...props }: ToolButtonProps) {
    return (
        <button
            ref={ref}
            type="button"
            title={props.title ?? props.label}
            aria-label={props['aria-label']}
            aria-expanded={props['aria-expanded']}
            aria-controls={props['aria-controls']}
            disabled={props.disabled}
            onClick={props.onClick}
            className={`flex min-h-12 min-w-11 shrink-0 lg:min-w-16 cursor-pointer flex-col items-center justify-center gap-1 px-0.5 py-1 font-pixel text-[0.7rem] leading-none lg:px-1 lg:text-xs enabled:hover:bg-forest disabled:cursor-not-allowed disabled:opacity-40 ${
                props.pressed === true
                    ? 'bg-forest text-starlight inset-ring-2 inset-ring-moss'
                    : props.danger === true
                      ? 'text-ember'
                      : 'text-starlight'
            }`}
        >
            <Icon name={props.icon} />
            <span>{props.label}</span>
        </button>
    );
}
