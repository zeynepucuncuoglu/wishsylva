import Icon from './Icon';
import PixelArt from './PixelArt';

/**
 * "Wishsylva" wordmark with its tagline. Not a heading. `compact` is the
 * small editor-header version without the botanical frame.
 */
export default function Logo(props: { readonly compact?: boolean }) {
    if (props.compact === true) {
        return (
            <span className="flex flex-col leading-none">
                <span className="flex items-center gap-1.5 font-display text-base text-starlight sm:text-xl">
                    <Icon
                        name="sparkle"
                        className="hidden text-glow sm:block"
                    />
                    Wishsylva
                </span>
                <span className="mt-0.5 hidden text-[0.65rem] tracking-[0.2em] text-mist uppercase sm:block sm:pl-6">
                    Where your dreams take root
                </span>
            </span>
        );
    }
    return (
        <div className="relative inline-flex px-10 sm:px-16">
            {/* Leafy sprigs hug both ends of the frame. */}
            <PixelArt
                name="sprig"
                scale={3}
                className="absolute top-1/2 left-0 h-auto w-13 -translate-y-1/2 sm:w-[78px]"
            />
            <PixelArt
                name="sprig"
                scale={3}
                mirrored
                className="absolute top-1/2 right-0 h-auto w-13 -translate-y-1/2 sm:w-[78px]"
            />
            <div className="pixel-frame-dark pixel-shadow flex flex-col items-center px-3 py-1 text-center sm:px-6">
                <span className="flex items-center gap-2 font-display text-2xl text-starlight sm:gap-3 sm:text-4xl">
                    <Icon name="sparkle" className="text-glow" />
                    Wishsylva
                    <Icon name="sparkle" className="text-glow" />
                </span>
                <span className="text-xs tracking-[0.15em] text-balance text-mist uppercase sm:tracking-[0.3em]">
                    Where your dreams take root
                </span>
            </div>
        </div>
    );
}
