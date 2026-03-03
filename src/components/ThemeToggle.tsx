import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
    floating?: boolean;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ floating = false }) => {
    const { theme, toggleTheme } = useTheme();

    const baseClasses = floating
        ? 'fixed top-5 right-5 z-[60] p-2.5 rounded-full border shadow-lg transition-all duration-300 hover:scale-105'
        : 'p-2 rounded-xl border transition-all duration-200 hover:scale-105';

    const themeClasses = floating
        ? 'bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 hover:border-white/30'
        : 'bg-white/5 hover:bg-white/10 border-white/10';

    return (
        <button
            onClick={toggleTheme}
            className={`${baseClasses} ${themeClasses}`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? (
                <Moon
                    className="w-[18px] h-[18px] transition-colors duration-200"
                    style={{ color: '#374151' }}
                    strokeWidth={1.75}
                />
            ) : (
                <Sun
                    className="w-[18px] h-[18px] text-yellow-400 transition-colors duration-200"
                    strokeWidth={1.75}
                />
            )}
        </button>
    );
};

export default ThemeToggle;
