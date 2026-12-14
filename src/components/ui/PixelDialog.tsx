import { useCallback, useId, type ReactNode } from 'react';
import Icon from './Icon';

interface PixelDialogProps {
    readonly title: string;
    readonly onClose: () => void;
    readonly children: ReactNode;
    /** 'sm' for short confirmations and progress (default 'md'). */
    readonly size?: 'sm' | 'md';
    /**
     * 'scroll' (default): the whole body scrolls under the title bar.
     * 'fill': the child is a flex column that fills the body and scrolls
     * one region itself (e.g. a long list), so controls above and below
     * that region stay visible. The dialog is anchored near the top, so
     * the controls do not move when the content gets shorter. The body
     * still scrolls as a fallback when even the shrunken content does not
     * fit (short viewports, large text zoom).
     */
    readonly layout?: 'scroll' | 'fill';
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
    const fill = props.layout === 'fill';

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                props.onClose();
            }}
            className={`pixel-frame pixel-shadow max-h-[90dvh] p-0 text-starlight backdrop:bg-midnight/80 ${props.size === 'sm' ? 'w-[min(28rem,94vw)]' : 'w-[min(36rem,94vw)]'} ${fill ? 'mx-auto mt-[5dvh] mb-auto overflow-hidden open:flex open:flex-col' : 'm-auto overflow-y-auto'}`}
        >
            <div className="sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b-2 border-forest bg-deep-teal px-3 pb-1">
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
            <div
                className={
                    fill
                        ? 'relative flex min-h-0 flex-auto flex-col overflow-y-auto overscroll-contain px-3 pt-4 pb-3'
                        : 'px-3 pt-4 pb-2'
                }
            >
                {props.children}
            </div>
        </dialog>
    );
}
