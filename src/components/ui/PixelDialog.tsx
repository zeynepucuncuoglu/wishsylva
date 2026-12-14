import { useCallback, useId, type ReactNode } from 'react';
import Icon from './Icon';

interface PixelDialogProps {
    readonly title: string;
    readonly onClose: () => void;
    readonly children: ReactNode;
    /** 'sm' for short confirmations and progress (default 'md'). */
    readonly size?: 'sm' | 'md';
}

/**
 * Modal dialog (native <dialog>: focus is moved inside and kept there, and
 * Escape closes it). Render it only while open; unmounting closes it.
 */
export default function PixelDialog(props: PixelDialogProps) {
    const titleId = useId();
    const dialogRef = useCallback((node: HTMLDialogElement | null) => {
        if (node !== null && !node.open) {
            node.showModal();
        }
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                props.onClose();
            }}
            className={`pixel-frame pixel-shadow m-auto max-h-[90dvh] overflow-y-auto p-0 text-starlight backdrop:bg-midnight/80 ${props.size === 'sm' ? 'w-[min(28rem,94vw)]' : 'w-[min(36rem,94vw)]'}`}
        >
            <div className="sticky top-0 z-10 flex items-center gap-2 border-b-2 border-forest bg-deep-teal px-3 pb-1">
                <Icon name="sparkle" className="shrink-0 text-glow" />
                <h2 id={titleId} className="flex-1 font-pixel text-xl">
                    {props.title}
                </h2>
                <button
                    type="button"
                    onClick={props.onClose}
                    aria-label="Close"
                    title="Close"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center text-mist hover:bg-forest hover:text-starlight"
                >
                    <Icon name="close" />
                </button>
            </div>
            <div className="px-3 pt-4 pb-2">{props.children}</div>
        </dialog>
    );
}
