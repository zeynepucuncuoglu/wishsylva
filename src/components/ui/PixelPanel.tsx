import { useId, type ReactNode } from 'react';
import Icon, { type IconName } from './Icon';
import PixelArt from './PixelArt';

interface PixelPanelProps {
    readonly title: string;
    readonly icon?: IconName;
    /** Optional controls on the right of the title bar. */
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly className?: string;
    /** Heading level of the title (default h2). */
    readonly headingLevel?: 2 | 3;
    /** Adds leafy sprigs on the frame corners (decorative). */
    readonly decorated?: boolean;
}

/** A framed "window" with a title bar; a labelled region. */
export default function PixelPanel(props: PixelPanelProps) {
    const headingId = useId();
    const Heading = props.headingLevel === 3 ? 'h3' : 'h2';
    return (
        <section
            aria-labelledby={headingId}
            className={`pixel-frame pixel-shadow relative text-starlight ${props.className ?? ''}`}
        >
            {props.decorated === true && (
                <>
                    <PixelArt
                        name="sprig"
                        scale={2}
                        className="pointer-events-none absolute -top-3 -left-7"
                    />
                    <PixelArt
                        name="sprig"
                        scale={2}
                        mirrored
                        className="pointer-events-none absolute -right-7 -bottom-3"
                    />
                </>
            )}
            <div className="flex flex-wrap items-center gap-2 border-b-2 border-forest px-3 pt-1 pb-2.5">
                {props.icon !== undefined && (
                    <Icon name={props.icon} className="shrink-0 text-glow" />
                )}
                <Heading id={headingId} className="flex-1 font-pixel text-xl">
                    {props.title}
                </Heading>
                {props.actions}
            </div>
            <div className="px-3 pt-4 pb-2">{props.children}</div>
        </section>
    );
}
