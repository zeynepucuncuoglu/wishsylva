import { useEffect, useRef, type ReactNode } from 'react';
import Icon from '../../components/ui/Icon';

interface PhotoDrawerProps {
    readonly id: string;
    readonly open: boolean;
    /** Closes the drawer; focus then returns to the toggle. */
    readonly onClose: () => void;
    readonly children: ReactNode;
}

/**
 * Collapsible, non-modal photo library: a panel over the right side of the
 * workspace on large screens, a bottom sheet on small ones. It stays
 * mounted while closed (hidden), so nothing in it is reset; uploads keep
 * running either way because their state lives in the photo provider.
 */
export default function PhotoDrawer(props: PhotoDrawerProps) {
    const headingRef = useRef<HTMLHeadingElement>(null);
    const { open } = props;

    // Move focus into the drawer when it opens, so keyboard and screen
    // reader users land on its content.
    useEffect(() => {
        if (open) {
            headingRef.current?.focus();
        }
    }, [open]);

    return (
        <section
            id={props.id}
            hidden={!open}
            aria-labelledby={`${props.id}-title`}
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    // Handled here so the page does not also deselect.
                    event.stopPropagation();
                    props.onClose();
                }
            }}
            className="pixel-frame pixel-shadow fixed inset-x-2 bottom-2 z-30 flex max-h-[72dvh] flex-col text-starlight lg:absolute lg:inset-x-auto lg:top-3 lg:right-3 lg:bottom-3 lg:max-h-none lg:w-[23rem]"
        >
            <div className="flex items-center gap-2 border-b-2 border-forest px-2 pb-2">
                <Icon name="photo" className="shrink-0 text-glow" />
                <h2
                    ref={headingRef}
                    id={`${props.id}-title`}
                    tabIndex={-1}
                    className="flex-1 font-pixel text-xl"
                >
                    Photos
                </h2>
                <button
                    type="button"
                    onClick={props.onClose}
                    aria-label="Close photos"
                    title="Close photos"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center text-mist hover:bg-forest hover:text-starlight"
                >
                    <Icon name="close" />
                </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
                {props.children}
            </div>
        </section>
    );
}
