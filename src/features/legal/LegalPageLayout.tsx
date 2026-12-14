import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { buttonClassName } from '../../components/ui/buttonStyles';
import ForestBackdrop from '../../components/ui/ForestBackdrop';
import Icon from '../../components/ui/Icon';
import Logo from '../../components/ui/Logo';

/** Readable long-form text page (privacy policy, licenses). */
export default function LegalPageLayout(props: {
    readonly title: string;
    readonly children: ReactNode;
}) {
    useEffect(() => {
        const previous = document.title;
        document.title = `${props.title} · Dreamboard`;
        window.scrollTo(0, 0);
        return () => {
            document.title = previous;
        };
    }, [props.title]);

    return (
        <div className="relative min-h-dvh">
            <ForestBackdrop subdued />
            <header className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 pt-4">
                <Logo compact />
                <Link to="/" className={buttonClassName('secondary', 'md')}>
                    <Icon name="chevron-left" />
                    Back to Dreamboard
                </Link>
            </header>
            <main className="mx-auto max-w-3xl px-4 pt-6 pb-12">
                <article className="pixel-frame pixel-shadow px-4 py-5 text-starlight sm:px-6 [&_a]:underline [&_a:hover]:text-glow [&_h2]:mt-7 [&_h2]:font-pixel [&_h2]:text-xl [&_h3]:mt-5 [&_h3]:font-semibold [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
                    <h1 className="font-pixel text-3xl">{props.title}</h1>
                    {props.children}
                </article>
            </main>
        </div>
    );
}
