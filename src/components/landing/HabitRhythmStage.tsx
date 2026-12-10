import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Award, BookOpen, Check, Droplet, Dumbbell, Flame, Sparkles, type LucideIcon } from 'lucide-react';

interface SampleHabit {
    id: string;
    name: string;
    goalType: 'Daily' | 'Weekly';
    difficulty: 'Easy' | 'Medium' | 'Hard';
    xp: number;
    baseStreak: number;
    Icon: LucideIcon;
}

const INITIAL_SAMPLE_HABITS: SampleHabit[] = [
    {
        id: 'mobility',
        name: 'Morning Mobility',
        goalType: 'Daily',
        difficulty: 'Hard',
        xp: 20,
        baseStreak: 13,
        Icon: Dumbbell,
    },
    {
        id: 'reading',
        name: 'Deep Reading',
        goalType: 'Daily',
        difficulty: 'Medium',
        xp: 10,
        baseStreak: 8,
        Icon: BookOpen,
    },
    {
        id: 'hydration',
        name: 'Evening Hydration',
        goalType: 'Daily',
        difficulty: 'Easy',
        xp: 5,
        baseStreak: 21,
        Icon: Droplet,
    },
];

// 7 columns x 6 rows (42 days) illustrative rhythm matrix
const CADENCE_MATRIX = [
    1, 2, 3, 2, 0, 2, 3,
    2, 3, 4, 3, 2, 1, 3,
    3, 2, 3, 4, 3, 3, 2,
    1, 3, 3, 2, 4, 3, 4,
    3, 4, 2, 3, 3, 4, 3,
    4, 3, 4, 4, 3, 4, 4,
];

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Three-plane architectural Habit Rhythm Stage for the landing Hero.
 * Uses illustrative sample entries grounded in HabitFlow's real Habit & XP schema.
 */
const HabitRhythmStage: React.FC = () => {
    const stageRef = useRef<HTMLDivElement>(null);
    const shouldReduceMotion = useReducedMotion();
    const [isDesktop, setIsDesktop] = useState(false);

    // Interactive sample check-in state (illustrative client-side preview only)
    const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({
        mobility: true,
        reading: true,
        hydration: false,
    });

    useEffect(() => {
        const mediaQuery = window.matchMedia('(min-width: 1024px)');
        const updateDesktop = () => setIsDesktop(mediaQuery.matches);
        updateDesktop();

        mediaQuery.addEventListener('change', updateDesktop);
        return () => mediaQuery.removeEventListener('change', updateDesktop);
    }, []);

    const { scrollYProgress } = useScroll({
        target: stageRef,
        offset: ['start end', 'end start'],
    });

    const decorativeParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

    const toggleSampleHabit = (id: string) => {
        setCompletedIds((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    // Match HabitFlow server/models/User.js level progression (100 XP per level tier)
    const baseXP = 305;
    const todayEarnedXP = INITIAL_SAMPLE_HABITS.reduce(
        (sum, habit) => sum + (completedIds[habit.id] ? habit.xp : 0),
        0
    );
    const totalSampleXP = baseXP + todayEarnedXP;
    const sampleLevel = Math.floor(totalSampleXP / 100) + 1;
    const levelProgressPct = totalSampleXP % 100;

    return (
        <div ref={stageRef} className="lp-stage-wrapper" aria-label="HabitFlow illustrative product preview">
            {/* Plane 0: Emerald Atmospheric Field & Architectural Contour Rings */}
            <motion.div
                className="lp-stage-plane-0"
                aria-hidden="true"
                style={isDesktop && !shouldReduceMotion ? { y: decorativeParallaxY } : undefined}
            >
                <div className="lp-stage-glow" />
                <svg
                    className="lp-stage-rings"
                    viewBox="0 0 500 500"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <circle cx="250" cy="250" r="228" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
                    <circle cx="250" cy="250" r="184" stroke="currentColor" strokeWidth="1" opacity="0.65" />
                    <circle cx="250" cy="250" r="138" stroke="currentColor" strokeWidth="1" strokeDasharray="2 6" opacity="0.55" />
                    <line x1="250" y1="12" x2="250" y2="488" stroke="currentColor" strokeWidth="1" opacity="0.28" />
                    <line x1="12" y1="250" x2="488" y2="250" stroke="currentColor" strokeWidth="1" opacity="0.28" />
                </svg>
            </motion.div>

            {/* Plane 1: Foreground Daily Rhythm Frame */}
            <motion.div
                className="lp-stage-plane-1"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.72, delay: shouldReduceMotion ? 0 : 0.18, ease: HERO_EASE }}
            >
                <div className="lp-stage-header">
                    <span className="lp-stage-tag">
                        <Sparkles className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        Sample Routine
                    </span>
                    <span className="lp-stage-level-pill">
                        Level {sampleLevel} · {totalSampleXP} XP
                    </span>
                </div>

                <div className="lp-habit-list" role="group" aria-label="Interactive sample habit check-ins">
                    {INITIAL_SAMPLE_HABITS.map((habit) => {
                        const isDone = Boolean(completedIds[habit.id]);
                        const displayedStreak = habit.baseStreak + (isDone ? 1 : 0);
                        const IconComponent = habit.Icon;

                        return (
                            <button
                                key={habit.id}
                                type="button"
                                onClick={() => toggleSampleHabit(habit.id)}
                                className={`lp-habit-row ${isDone ? 'lp-habit-row--done' : ''}`}
                                aria-pressed={isDone}
                                aria-label={`${habit.name}, ${habit.goalType}, ${habit.difficulty}, +${habit.xp} XP, ${displayedStreak} day streak, ${isDone ? 'completed' : 'not yet completed'}`}
                            >
                                <div className="lp-habit-left">
                                    <span className="lp-habit-icon-well" aria-hidden="true">
                                        <IconComponent className="w-[18px] h-[18px]" strokeWidth={1.85} />
                                    </span>
                                    <div className="lp-habit-meta">
                                        <div className="lp-habit-name">{habit.name}</div>
                                        <div className="lp-habit-sub">
                                            <span>{habit.goalType}</span>
                                            <span aria-hidden="true">·</span>
                                            <span>{habit.difficulty}</span>
                                            <span aria-hidden="true">·</span>
                                            <span>+{habit.xp} XP</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="lp-habit-right">
                                    <span className="lp-streak-chip">
                                        <Flame className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                                        {displayedStreak}d
                                    </span>
                                    <span
                                        className={`lp-check-circle ${isDone ? 'lp-check-circle--done' : ''}`}
                                        aria-hidden="true"
                                    >
                                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="lp-xp-footer">
                    <div className="lp-xp-top">
                        <span>Level {sampleLevel} Progress</span>
                        <span className="lp-xp-value">
                            +{todayEarnedXP} XP today ({levelProgressPct}%)
                        </span>
                    </div>
                    <div
                        className="lp-xp-track"
                        role="progressbar"
                        aria-valuenow={levelProgressPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Sample level progress ${levelProgressPct}%`}
                    >
                        <div className="lp-xp-fill" style={{ width: `${levelProgressPct}%` }} />
                    </div>
                </div>
            </motion.div>

            {/* Plane 2: Offset Companion Depth Card (Consistency Matrix) */}
            <motion.div
                className="lp-stage-plane-2"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.72, delay: shouldReduceMotion ? 0 : 0.34, ease: HERO_EASE }}
            >
                <div className="lp-matrix-header">
                    <span className="lp-matrix-title">Cadence Matrix</span>
                    <span className="lp-matrix-badge">
                        <Award className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        7-Day Warrior
                    </span>
                </div>

                <div className="lp-cadence-grid" aria-hidden="true">
                    {CADENCE_MATRIX.map((level, idx) => (
                        <span
                            key={idx}
                            className={`lp-cadence-cell ${level > 0 ? `lp-cadence-cell--${level}` : ''}`}
                        />
                    ))}
                </div>

                <div className="lp-matrix-footer">
                    <span>Best Streak · 21d</span>
                    <span>Illustrative Preview</span>
                </div>
            </motion.div>
        </div>
    );
};

export default HabitRhythmStage;
