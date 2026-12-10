import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
    floating?: boolean;
    variant?: 'default' | 'sidebar';
    showLabel?: boolean;
    className?: string;
}

/**
 * Shared ThemeToggle powered by ThemeContext.
 * - Default mode uses --hf-* semantic tokens for high contrast in both light and dark themes.
 * - Sidebar mode adapts to the deep-forest AppShell sidebar and mobile drawer.
 * - Floating mode preserves existing fixed-corner behavior for Auth pages.
 */
const ThemeToggle: React.FC<ThemeToggleProps> = ({
    floating = false,
    variant = 'default',
    showLabel = false,
    className = '',
}) => {
    const { theme, toggleTheme } = useTheme();
    const isLight = theme === 'light';
    const nextModeLabel = isLight ? 'Switch to dark mode' : 'Switch to light mode';

    if (variant === 'sidebar') {
        return (
            <button
                type="button"
                onClick={toggleTheme}
                className={`hf-sidebar-action ${className}`.trim()}
                title={nextModeLabel}
                aria-label={nextModeLabel}
            >
                {isLight ? (
                    <Moon className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                    <Sun className="w-[18px] h-[18px] flex-shrink-0" style={{ color: '#A7F3D0' }} strokeWidth={1.75} aria-hidden="true" />
                )}
                {showLabel && (
                    <span>{isLight ? 'Light Theme' : 'Dark Theme'}</span>
                )}
            </button>
        );
    }

    const floatingStyle: React.CSSProperties = floating
        ? {
              position: 'fixed',
              top: '1.25rem',
              right: '1.25rem',
              zIndex: 60,
          }
        : {};

    return (
        <button
            type="button"
            onClick={toggleTheme}
            className={`hf-btn hf-btn--secondary hf-btn--icon ${floating ? 'hf-btn--pill' : ''} ${className}`.trim()}
            style={{
                width: '40px',
                height: '40px',
                boxShadow: floating ? 'var(--hf-shadow-md)' : undefined,
                backdropFilter: floating ? 'blur(12px)' : undefined,
                ...floatingStyle,
            }}
            title={nextModeLabel}
            aria-label={nextModeLabel}
        >
            {isLight ? (
                <Moon
                    className="w-[18px] h-[18px]"
                    style={{ color: 'var(--hf-text-primary)' }}
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
            ) : (
                <Sun
                    className="w-[18px] h-[18px]"
                    style={{ color: 'var(--hf-accent-text)' }}
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
            )}
        </button>
    );
};

export default ThemeToggle;
