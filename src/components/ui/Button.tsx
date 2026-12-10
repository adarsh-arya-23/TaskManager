import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    pill?: boolean;
    fullWidth?: boolean;
    loading?: boolean;
    iconLeft?: React.ReactNode;
    iconRight?: React.ReactNode;
}

/**
 * Shared HabitFlow workspace button supporting primary, secondary, ghost, and danger variants
 * with accessible loading, disabled, and focus-visible states.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            variant = 'primary',
            size = 'md',
            pill = false,
            fullWidth = false,
            loading = false,
            iconLeft,
            iconRight,
            disabled,
            className = '',
            children,
            type = 'button',
            ...rest
        },
        ref
    ) => {
        const classes = [
            'hf-btn',
            `hf-btn--${variant}`,
            size !== 'md' ? `hf-btn--${size}` : '',
            pill ? 'hf-btn--pill' : '',
            fullWidth ? 'hf-btn--full' : '',
            className,
        ]
            .filter(Boolean)
            .join(' ');

        return (
            <button
                ref={ref}
                type={type}
                disabled={disabled || loading}
                aria-busy={loading || undefined}
                className={classes}
                {...rest}
            >
                {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                    iconLeft
                )}
                {children}
                {!loading && iconRight}
            </button>
        );
    }
);

Button.displayName = 'Button';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    label: string;
}

/**
 * Accessible square icon button with expanded touch target on mobile viewports.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ variant = 'secondary', label, className = '', children, type = 'button', ...rest }, ref) => {
        return (
            <button
                ref={ref}
                type={type}
                aria-label={label}
                title={label}
                className={`hf-btn hf-btn--${variant} hf-btn--icon ${className}`.trim()}
                {...rest}
            >
                {children}
            </button>
        );
    }
);

IconButton.displayName = 'IconButton';

