import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, Flame, Target, TrendingUp } from 'lucide-react';

export interface HabitStatsOverviewProps {
    completionRate: number;
    currentStreak: number;
    longestStreak: number;
    totalCompletions: number;
    xpEarned: number;
}

const STAT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Four-card performance summary row using tabular JetBrains Mono readouts.
 */
export const HabitStatsOverview: React.FC<HabitStatsOverviewProps> = ({
    completionRate,
    currentStreak,
    longestStreak,
    totalCompletions,
    xpEarned,
}) => {
    const shouldReduceMotion = useReducedMotion();

    const tileMotion = (idx: number) =>
        shouldReduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 8 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.24, delay: idx * 0.04, ease: STAT_EASE },
              };

    return (
        <section className="hf-hd-stats" aria-label="Habit performance summary">
            <motion.div className="hf-hd-stat-card hf-hd-stat-card--featured" {...tileMotion(0)}>
                <div className="hf-hd-stat-head">
                    <span className="hf-hd-stat-label">Completion Rate</span>
                    <span className="hf-hd-stat-icon" aria-hidden="true">
                        <TrendingUp className="w-4 h-4" />
                    </span>
                </div>
                <div className="hf-hd-stat-val-row">
                    <span className="hf-hd-stat-val">{completionRate.toFixed(0)}%</span>
                    <span className="hf-hd-stat-sub">Logged ratio</span>
                </div>
            </motion.div>

            <motion.div className="hf-hd-stat-card" {...tileMotion(1)}>
                <div className="hf-hd-stat-head">
                    <span className="hf-hd-stat-label">Current Streak</span>
                    <span className="hf-hd-stat-icon hf-hd-stat-icon--streak" aria-hidden="true">
                        <Flame className="w-4 h-4" />
                    </span>
                </div>
                <div className="hf-hd-stat-val-row">
                    <span className="hf-hd-stat-val">{currentStreak}d</span>
                    <span className="hf-hd-stat-sub">Active run</span>
                </div>
            </motion.div>

            <motion.div className="hf-hd-stat-card" {...tileMotion(2)}>
                <div className="hf-hd-stat-head">
                    <span className="hf-hd-stat-label">Best Streak</span>
                    <span className="hf-hd-stat-icon" aria-hidden="true">
                        <Award className="w-4 h-4" />
                    </span>
                </div>
                <div className="hf-hd-stat-val-row">
                    <span className="hf-hd-stat-val">{longestStreak}d</span>
                    <span className="hf-hd-stat-sub">Personal record</span>
                </div>
            </motion.div>

            <motion.div className="hf-hd-stat-card" {...tileMotion(3)}>
                <div className="hf-hd-stat-head">
                    <span className="hf-hd-stat-label">Total Completions</span>
                    <span className="hf-hd-stat-icon hf-hd-stat-icon--info" aria-hidden="true">
                        <Target className="w-4 h-4" />
                    </span>
                </div>
                <div className="hf-hd-stat-val-row">
                    <span className="hf-hd-stat-val">{totalCompletions}</span>
                    <span className="hf-hd-stat-sub">{xpEarned} XP</span>
                </div>
            </motion.div>
        </section>
    );
};

