import type { ButtonHTMLAttributes, ReactNode } from 'react';
import {
    buttonClassName,
    type ButtonSize,
    type ButtonVariant,
} from './buttonStyles';
import Icon, { type IconName } from './Icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    readonly children: ReactNode;
    readonly variant?: ButtonVariant;
    /** 'lg' for the main call to action. */
    readonly size?: ButtonSize;
    readonly icon?: IconName;
    /** Shows only the icon; the children remain the accessible name. */
    readonly iconOnly?: boolean;
    /** Shows the button as working; it is also disabled meanwhile. */
    readonly busy?: boolean;
}

/** Pixel-framed button. Pass `type` and ARIA props as usual. */
export default function Button(props: ButtonProps) {
    const {
        children,
        variant = 'secondary',
        size = 'md',
        icon,
        iconOnly = false,
        busy = false,
        className = '',
        type = 'button',
        disabled,
        ...rest
    } = props;
    return (
        <button
            type={type}
            disabled={disabled === true || busy}
            aria-busy={busy || undefined}
            className={`${buttonClassName(variant, size)} ${iconOnly ? 'min-w-11 px-0!' : ''} ${className}`}
            {...rest}
        >
            {icon !== undefined && (
                <Icon name={icon} scale={size === 'lg' ? 3 : 2} />
            )}
            <span className={iconOnly ? 'sr-only' : undefined}>{children}</span>
        </button>
    );
}
