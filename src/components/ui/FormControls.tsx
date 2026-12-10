import React, { forwardRef, useId } from 'react';
import { AlertCircle, Search, X } from 'lucide-react';

interface BaseFieldProps {
    label?: string;
    error?: string;
    hint?: string;
}

export interface InputFieldProps
    extends React.InputHTMLAttributes<HTMLInputElement>,
        BaseFieldProps {
    icon?: React.ReactNode;
    inputSize?: 'md' | 'lg';
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
    ({ label, error, hint, icon, inputSize = 'md', id: externalId, className = '', ...rest }, ref) => {
        const generatedId = useId();
        const inputId = externalId ?? generatedId;
        const errorId = `${inputId}-error`;
        const hintId = `${inputId}-hint`;
        const hasError = Boolean(error);

        const describedBy = [hasError ? errorId : '', hint && !hasError ? hintId : '']
            .filter(Boolean)
            .join(' ') || undefined;

        const inputClasses = [
            'hf-input',
            inputSize === 'lg' ? 'hf-input--lg' : '',
            icon ? 'hf-input--with-icon' : '',
            hasError ? 'is-error' : '',
            className,
        ]
            .filter(Boolean)
            .join(' ');

        return (
            <div className="hf-field">
                {label && (
                    <label htmlFor={inputId} className="hf-label">
                        {label}
                    </label>
                )}
                <div className="hf-input-wrap">
                    {icon && (
                        <span className="hf-input-icon" aria-hidden="true">
                            {icon}
                        </span>
                    )}
                    <input
                        ref={ref}
                        id={inputId}
                        className={inputClasses}
                        aria-invalid={hasError || undefined}
                        aria-describedby={describedBy}
                        {...rest}
                    />
                </div>
                {hasError && (
                    <div id={errorId} role="alert" className="hf-field-error">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                )}
                {hint && !hasError && (
                    <p id={hintId} className="text-xs" style={{ color: 'var(--hf-text-muted)' }}>
                        {hint}
                    </p>
                )}
            </div>
        );
    }
);

InputField.displayName = 'InputField';

export interface TextareaFieldProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
        BaseFieldProps {}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
    ({ label, error, hint, id: externalId, className = '', ...rest }, ref) => {
        const generatedId = useId();
        const inputId = externalId ?? generatedId;
        const errorId = `${inputId}-error`;
        const hasError = Boolean(error);

        return (
            <div className="hf-field">
                {label && (
                    <label htmlFor={inputId} className="hf-label">
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={inputId}
                    className={`hf-textarea ${hasError ? 'is-error' : ''} ${className}`.trim()}
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errorId : undefined}
                    {...rest}
                />
                {hasError && (
                    <div id={errorId} role="alert" className="hf-field-error">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                )}
                {hint && !hasError && (
                    <p className="text-xs" style={{ color: 'var(--hf-text-muted)' }}>
                        {hint}
                    </p>
                )}
            </div>
        );
    }
);

TextareaField.displayName = 'TextareaField';

export interface SelectOption {
    value: string;
    label: string;
}

export interface SelectFieldProps
    extends React.SelectHTMLAttributes<HTMLSelectElement>,
        BaseFieldProps {
    options?: SelectOption[];
    selectSize?: 'md' | 'lg';
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
    ({ label, error, options, selectSize = 'md', id: externalId, className = '', children, ...rest }, ref) => {
        const generatedId = useId();
        const selectId = externalId ?? generatedId;
        const errorId = `${selectId}-error`;
        const hasError = Boolean(error);

        return (
            <div className="hf-field">
                {label && (
                    <label htmlFor={selectId} className="hf-label">
                        {label}
                    </label>
                )}
                <select
                    ref={ref}
                    id={selectId}
                    className={`hf-select ${selectSize === 'lg' ? 'hf-select--lg' : ''} ${hasError ? 'is-error' : ''} ${className}`.trim()}
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errorId : undefined}
                    {...rest}
                >
                    {options
                        ? options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                  {opt.label}
                              </option>
                          ))
                        : children}
                </select>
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

SelectField.displayName = 'SelectField';

export interface SearchFieldProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
    value: string;
    onValueChange: (next: string) => void;
    label?: string;
}

/**
 * Search input with leading search glyph, Escape-key clear, and accessible clear button.
 */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
    ({ value, onValueChange, label, id: externalId, className = '', placeholder = 'Search…', ...rest }, ref) => {
        const generatedId = useId();
        const inputId = externalId ?? generatedId;

        const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Escape' && value) {
                e.stopPropagation();
                onValueChange('');
            }
            rest.onKeyDown?.(e);
        };

        return (
            <div className="hf-field">
                {label && (
                    <label htmlFor={inputId} className="hf-label">
                        {label}
                    </label>
                )}
                <div className="hf-input-wrap">
                    <span className="hf-input-icon" aria-hidden="true">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        ref={ref}
                        id={inputId}
                        type="search"
                        value={value}
                        onChange={(e) => onValueChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                        className={`hf-input hf-search-input ${className}`.trim()}
                        {...rest}
                    />
                    {value.length > 0 && (
                        <button
                            type="button"
                            className="hf-search-clear"
                            onClick={() => onValueChange('')}
                            aria-label="Clear search"
                            title="Clear search"
                        >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>
        );
    }
);

SearchField.displayName = 'SearchField';

