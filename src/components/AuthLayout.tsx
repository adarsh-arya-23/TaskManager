import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import ParticleBackground from './ParticleBackground';
import ThemeToggle from './ThemeToggle';

interface AuthLayoutProps {
    children: ReactNode;
    animationKey: string;
}

/* ─── Page transition variants ─────────────────────── */
const pageVariants = {
    initial: { opacity: 0, y: 12, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -8, scale: 1.01 },
};
const reducedVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
};
const pageTransition = {
    type: 'tween' as const,
    ease: [0.16, 1, 0.3, 1], // expo-out — snappy but smooth
    duration: 0.22,
};
const reducedTransition = { duration: 0.14 };

export default function AuthLayout({ children, animationKey }: AuthLayoutProps) {
    const { theme } = useTheme();
    const isLight = theme === 'light';
    const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── Radial glow colors per theme ───────────────── */
    const glowA = isLight
        ? 'radial-gradient(ellipse 70% 60% at 20% 50%, rgba(22,163,74,0.07) 0%, transparent 70%)'
        : 'radial-gradient(ellipse 65% 55% at 18% 50%, rgba(22,163,74,0.10) 0%, transparent 70%)';

    const glowB = isLight
        ? 'radial-gradient(ellipse 50% 50% at 80% 80%, rgba(134,239,172,0.06) 0%, transparent 65%)'
        : 'radial-gradient(ellipse 50% 50% at 80% 80%, rgba(5,46,22,0.60) 0%, transparent 65%)';

    return (
        /*
         * Layer 1 — Base solid background (from CSS token)
         * All layers are position:fixed or position:absolute so they
         * never affect document layout / scrolling.
         */
        <div
            className="auth-screen"
            style={{ background: 'var(--bg-primary-gradient)' }}
        >
            {/* ── Layer 2 — Radial ambient glow (behind particles) ── */}
            <div
                aria-hidden="true"
                style={{
                    position: 'fixed',
                    inset: 0,
                    background: `${glowA}, ${glowB}`,
                    pointerEvents: 'none',
                    zIndex: 1,
                    transition: 'background 0.4s ease',
                }}
            />

            {/* ── Layer 3 — Particle canvas ── */}
            <ParticleBackground />   {/* renders at z-index: 0 — fixed, full-viewport */}

            {/* ── Layer 4 — Floating UI chrome ── */}
            <ThemeToggle floating />

            {/* ── Layer 5 — Scrollable content area + card ── */}
            <div
                className="auth-scroll-container"
                style={{ position: 'relative', zIndex: 10 }}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={animationKey}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        variants={prefersReducedMotion ? reducedVariants : pageVariants}
                        transition={prefersReducedMotion ? reducedTransition : pageTransition}
                        className="w-full max-w-[1100px] mx-auto"
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
