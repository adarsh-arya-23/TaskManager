import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import LandingNav from '../components/landing/LandingNav';
import HabitRhythmStage from '../components/landing/HabitRhythmStage';
import '../styles/landing.css';

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Public Landing Page — Editorial Hero Composition.
 * Scoped under .lp-root to preserve application routes and tokens cleanly.
 */
export default function Landing() {
    const shouldReduceMotion = useReducedMotion();
    const [isDesktop, setIsDesktop] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(min-width: 1024px)');
        const updateDesktop = () => setIsDesktop(mediaQuery.matches);
        updateDesktop();

        mediaQuery.addEventListener('change', updateDesktop);
        return () => mediaQuery.removeEventListener('change', updateDesktop);
    }, []);

    const copyContainerVariants = {
        hidden: { opacity: shouldReduceMotion ? 1 : 0 },
        visible: {
            opacity: 1,
            transition: shouldReduceMotion
                ? { duration: 0 }
                : { staggerChildren: 0.08, delayChildren: 0.04 },
        },
    };

    const copyItemVariants = {
        hidden: shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
        visible: {
            opacity: 1,
            y: 0,
            transition: shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.58, ease: HERO_EASE },
        },
    };

    return (
        <MotionConfig reducedMotion="user">
            <div className="lp-root" id="top">
                <a href="#main-content" className="lp-skip-link">
                    Skip to content
                </a>

                {/* Atmospheric Architectural Backdrop */}
                <div className="lp-atmosphere" aria-hidden="true">
                    <div className="lp-arch-grid" />
                    <motion.div
                        className="lp-ambient-halo"
                        animate={
                            isDesktop && !shouldReduceMotion
                                ? {
                                      x: [0, 12, -8, 0],
                                      y: [0, -10, 8, 0],
                                      opacity: [0.88, 1, 0.9, 0.88],
                                  }
                                : undefined
                        }
                        transition={
                            isDesktop && !shouldReduceMotion
                                ? {
                                      duration: 16,
                                      repeat: Infinity,
                                      ease: 'easeInOut',
                                  }
                                : undefined
                        }
                    />
                </div>

                {/* Minimal Editorial Navigation */}
                <LandingNav />

                {/* Hero Composition */}
                <main id="main-content">
                    <section className="lp-hero-section" aria-labelledby="lp-hero-heading">
                        <div className="lp-hero-grid">
                            <motion.div
                                className="lp-hero-copy"
                                variants={copyContainerVariants}
                                initial="hidden"
                                animate="visible"
                            >
                                <motion.div className="lp-eyebrow" variants={copyItemVariants}>
                                    <span className="lp-eyebrow-dot" aria-hidden="true" />
                                    <span>Daily Habit Architecture</span>
                                </motion.div>

                                <motion.h1
                                    id="lp-hero-heading"
                                    className="lp-hero-title"
                                    variants={copyItemVariants}
                                >
                                    <span className="lp-hero-line">Build daily habits</span>
                                    <span className="lp-hero-line">
                                        that <em className="lp-hero-italic">quietly</em> compound.
                                    </span>
                                </motion.h1>

                                <motion.p className="lp-hero-sub" variants={copyItemVariants}>
                                    Track daily and weekly routines, protect unbroken streaks, earn XP toward new levels, and follow your consistency across calendars and heatmaps.
                                </motion.p>

                                <motion.div className="lp-hero-actions" variants={copyItemVariants}>
                                    <Link to="/signup" className="lp-btn-primary">
                                        <span>Get Started</span>
                                        <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                                    </Link>

                                    <Link to="/login" className="lp-btn-secondary">
                                        <span>Log in</span>
                                    </Link>
                                </motion.div>
                            </motion.div>

                            <HabitRhythmStage />
                        </div>
                    </section>
                </main>
            </div>
        </MotionConfig>
    );
}
