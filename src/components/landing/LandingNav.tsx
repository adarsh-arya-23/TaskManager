import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { HabitFlowLogo } from '../brand/HabitFlowLogo';

/**
 * Simplified, conversion-focused editorial navigation capsule for the landing page.
 * Left: HabitFlow logo + wordmark | Right: Theme toggle + Log in + Get Started.
 */
const LandingNav: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const shouldReduceMotion = useReducedMotion();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);
        };
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleScrollTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: shouldReduceMotion ? 'auto' : 'smooth',
        });
    };

    const nextThemeLabel = theme === 'light' ? 'dark' : 'light';

    return (
        <header className="lp-nav-header">
            <nav
                aria-label="Primary"
                className={`lp-nav-capsule ${scrolled ? 'lp-nav-capsule--scrolled' : ''}`}
            >
                <a
                    href="#top"
                    className="lp-brand-link"
                    aria-label="HabitFlow home"
                    onClick={handleScrollTop}
                >
                    <HabitFlowLogo variant="horizontal" size="md" animated />
                </a>

                <div className="lp-nav-actions">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="lp-theme-btn"
                        aria-label={`Switch to ${nextThemeLabel} theme`}
                        title={`Switch to ${nextThemeLabel} theme`}
                    >
                        {theme === 'light' ? (
                            <Moon className="w-[17px] h-[17px]" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                            <Sun className="w-[17px] h-[17px]" strokeWidth={1.75} aria-hidden="true" />
                        )}
                    </button>

                    <Link to="/login" className="lp-nav-signin">
                        Log in
                    </Link>

                    <Link to="/signup" className="lp-nav-cta">
                        Get Started
                    </Link>
                </div>
            </nav>
        </header>
    );
};

export default LandingNav;
