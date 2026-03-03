import React, { forwardRef, useId } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle } from 'lucide-react';

interface AuthFormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    /** Plain text label shown above the field */
    label: string;
    /** Lucide icon to display on the leading side */
    icon: LucideIcon;
    /** If provided, shows an inline error message below the field */
    error?: string;
}

/**
 * Standardised auth input field.
 * - 48 px height (via .auth-input)
 * - Leading icon
 * - WCAG-compliant inline error (replaces browser-native tooltip)
 * - Fully token-driven — no hardcoded colors
 */
const AuthFormInput = forwardRef<HTMLInputElement, AuthFormInputProps>(
    ({ label, icon: Icon, error, id: externalId, className, ...rest }, ref) => {
        const generatedId = useId();
        const inputId = externalId ?? generatedId;
        const errorId = `${inputId}-err`;
        const hasError = Boolean(error);

        return (
            <div className="flex flex-col">
                <label htmlFor={inputId} className="auth-label">
                    {label}
                </label>

                {/* Input wrapper */}
                <div className="relative">
                    {/* Leading icon */}
                    <span
                        className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5"
                        aria-hidden="true"
                    >
                        <Icon
                            className="w-[17px] h-[17px] transition-colors duration-200"
                            style={{ color: 'var(--auth-input-icon)' }}
                            strokeWidth={1.75}
                        />
                    </span>

                    <input
                        ref={ref}
                        id={inputId}
                        /* Apply error modifier class when invalid */
                        className={`auth-input pl-10 pr-4 ${hasError ? 'is-error' : ''} ${className ?? ''}`}
                        aria-describedby={hasError ? errorId : undefined}
                        aria-invalid={hasError}
                        /* noValidate is set on the <form> — browser tooltip suppressed */
                        {...rest}
                    />
                </div>

                {/* Inline error message — replaces browser tooltip */}
                {hasError && (
                    <div
                        id={errorId}
                        role="alert"
                        className="flex items-center gap-1.5 mt-1.5"
                    >
                        <AlertCircle
                            className="w-3.5 h-3.5 flex-shrink-0"
                            style={{ color: 'var(--auth-error-icon)' }}
                            aria-hidden="true"
                            strokeWidth={2}
                        />
                        <span
                            className="text-[12px] font-medium leading-none"
                            style={{ color: 'var(--auth-error-text)' }}
                        >
                            {error}
                        </span>
                    </div>
                )}
            </div>
        );
    }
);

AuthFormInput.displayName = 'AuthFormInput';
export default AuthFormInput;
