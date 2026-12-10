import React, { forwardRef, useId, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

interface AuthFormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    /** Plain text label shown above the field */
    label: string;
    /** Lucide icon to display on the leading side */
    icon: LucideIcon;
    /** If provided, shows an inline error message below the field */
    error?: string;
    /** Optional callback notified whenever a password visibility toggle changes */
    onPasswordVisibilityChange?: (visible: boolean) => void;
}

/**
 * Standardized accessible auth input field powered by unified --hf-* tokens.
 * Automatically renders an accessible Show/Hide password button for type="password".
 */
const AuthFormInput = forwardRef<HTMLInputElement, AuthFormInputProps>(
    (
        {
            label,
            icon: Icon,
            error,
            id: externalId,
            type = 'text',
            className = '',
            onPasswordVisibilityChange,
            ...rest
        },
        ref
    ) => {
        const generatedId = useId();
        const inputId = externalId ?? generatedId;
        const errorId = `${inputId}-err`;
        const hasError = Boolean(error);

        const isPasswordField = type === 'password';
        const [showPassword, setShowPassword] = useState(false);

        const resolvedType = isPasswordField ? (showPassword ? 'text' : 'password') : type;

        const handleTogglePassword = () => {
            const next = !showPassword;
            setShowPassword(next);
            onPasswordVisibilityChange?.(next);
        };

        return (
            <div className="hf-field">
                <label htmlFor={inputId} className="hf-label">
                    {label}
                </label>

                <div className="hf-input-wrap">
                    <span className="hf-input-icon" aria-hidden="true">
                        <Icon className="w-[17px] h-[17px]" strokeWidth={1.75} />
                    </span>

                    <input
                        ref={ref}
                        id={inputId}
                        type={resolvedType}
                        className={`hf-input hf-input--lg hf-input--with-icon ${
                            isPasswordField ? 'hf-input--with-eye' : ''
                        } ${hasError ? 'is-error' : ''} ${className}`.trim()}
                        aria-describedby={hasError ? errorId : undefined}
                        aria-invalid={hasError || undefined}
                        {...rest}
                    />

                    {isPasswordField && (
                        <button
                            type="button"
                            onClick={handleTogglePassword}
                            className="hf-auth-eye-btn"
                            aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                            aria-pressed={showPassword}
                        >
                            {showPassword ? (
                                <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                                <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                        </button>
                    )}
                </div>

                {hasError && (
                    <div id={errorId} role="alert" className="hf-field-error">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                )}
            </div>
        );
    }
);

AuthFormInput.displayName = 'AuthFormInput';
export default AuthFormInput;
