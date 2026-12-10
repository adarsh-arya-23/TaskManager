import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import '../styles/auth.css';
import ParticleBackground from './ParticleBackground';
import ThemeToggle from './ThemeToggle';
import { HabitFlowLogo } from './brand/HabitFlowLogo';

interface AuthLayoutProps {
    children: ReactNode;
    animationKey: string;
}

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Shared atmospheric wrapper for Login and Signup with non-overlapping top utility bar
 * (official HabitFlow Home link + inline ThemeToggle) and reduced-motion-safe page transitions.
 */
export default function AuthLayout({ children, animationKey }: AuthLayoutProps) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <MotionConfig reducedMotion="user">
            <div className="hf-auth-screen">
                <div className="hf-auth-ambient" aria-hidden="true" />
                <ParticleBackground />

                <main className="hf-auth-container" id="main-content">
                    <nav className="hf-auth-topbar" aria-label="Authentication navigation">
                        <Link
                            to="/"
                            className="hf-auth-home-link"
                            aria-label="Back to HabitFlow home page"
                        >
                            <ArrowLeft className="w-4 h-4 opacity-75" aria-hidden="true" />
                            <HabitFlowLogo variant="horizontal" size="sm" />
                        </Link>

                        <ThemeToggle />
                    </nav>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={animationKey}
                            initial={
                                shouldReduceMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: 10, scale: 0.99 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={
                                shouldReduceMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -6, scale: 1.004 }
                            }
                            transition={{
                                duration: shouldReduceMotion ? 0.14 : 0.22,
                                ease: CARD_EASE,
                            }}
                            className="w-full"
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </MotionConfig>
    );
}
