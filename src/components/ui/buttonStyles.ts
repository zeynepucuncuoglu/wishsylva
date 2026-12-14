export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
    // Disabled primary has its own muted frame (index.css); the others fade.
    primary:
        'pixel-button-primary text-midnight font-semibold disabled:text-mist',
    secondary: 'pixel-button-secondary text-starlight disabled:opacity-45',
    danger: 'pixel-button-danger text-ember disabled:opacity-45',
};

const SIZES: Record<ButtonSize, string> = {
    // Every size keeps a ≥ 44 px tall touch target except 'sm' (36 px),
    // which is for secondary actions inside dense lists.
    sm: 'min-h-9 px-1.5 text-sm gap-1.5',
    md: 'min-h-11 px-2.5 text-base gap-2',
    lg: 'min-h-16 px-5 text-xl sm:text-2xl gap-3',
};

/** Classes for a pixel button, also used to style links as buttons. */
export function buttonClassName(
    variant: ButtonVariant = 'secondary',
    size: ButtonSize = 'md',
): string {
    return `${VARIANTS[variant]} ${SIZES[size]} inline-flex cursor-pointer items-center justify-center font-pixel leading-tight select-none disabled:cursor-not-allowed`;
}
