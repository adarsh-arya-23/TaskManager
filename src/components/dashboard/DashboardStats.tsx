import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, Flame, Target, Trophy } from 'lucide-react';
import { ProgressBar, Skeleton } from '../ui';

export interface DashboardStatsProps {
    loading: boolean;
    totalStreak: number;
    totalCompletions: number;
    activeHabitsCount: number;
    level: number;
    totalXP: number;
    badgeCount: number;
}

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Four-tile Performance Overview strip displaying only verified HabitFlow user and habit stats.
 * Preserves the existing Dashboard XP progress bar formula for UI compatibility.
 */
export const DashboardStats: React.FC<DashboardStatsProps> = ({
    loading,
    totalStreak,
    totalCompletions,
    activeHabitsCount,
    level,
    totalXP,
    badgeCount,
}) => {
    const shouldReduceMotion = useReducedMotion();

    // Preserve existing Dashboard.tsx level-progress math (reported separately from User.js / useXPSystem.ts)
    const xpForCurrentLevelBase = (level - 1) * 100;
    const xpNeeded = level * 100;
    const rawProgress = xpNeeded > 0 ? ((totalXP - xpForCurrentLevelBase) / xpNeeded) * 100 : 0;
    const xpProgress = Math.min(100, Math.max(0, Math.round(rawProgress)));

    if (loading) {
        return (
            <section className="hf-dash-stats" aria-label="Performance overview loading">
                {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="hf-stat-tile">
                        <div className="hf-stat-tile-top">
                            <Skeleton width={96} height={12} />
                            <Skeleton width={34} height={34} rounded="10px" />
                        </div>
                        <Skeleton width={76} height={26} />
                        <Skeleton width="75%" height={10} />
                    </div>
                ))}
            </section>
        );
    }

    const tileMotion = (index: number) =>
        shouldReduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 10 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.28, delay: index * 0.04, ease: CARD_EASE },
              };

    return (
        <section className="hf-dash-stats" aria-label="Performance overview">
            <motion.div className="hf-stat-tile hf-stat-tile--featured" {...tileMotion(0)}>
                <div className="hf-stat-tile-top">
                    <span className="hf-stat-label">Active Streaks</span>
                    <span className="hf-stat-icon hf-stat-icon--streak" aria-hidden="true">
                        <Flame className="w-4 h-4" />
                    </span>
                </div>
                <div className="hf-stat-value-row">
                    <span className="hf-stat-value">{totalStreak}d</span>
                    <span className="hf-stat-sub">
                        {activeHabitsCount} {activeHabitsCount === 1 ? 'habit' : 'habits'}
                    </span>
                </div>
            </motion.div>

            <motion.div className="hf-stat-tile" {...tileMotion(1)}>
                <div className="hf-stat-tile-top">
                    <span className="hf-stat-label">Total Completions</span>
                    <span className="hf-stat-icon" aria-hidden="true">
                        <Target className="w-4 h-4" />
                    </span>
                </div>
                <div className="hf-stat-value-row">
                    <span className="hf-stat-value">{totalCompletions}</span>
                    <span className="hf-stat-sub">Logged check-ins</span>
                </div>
            </motion.div>

            <motion.div className="hf-stat-tile" {...tileMotion(2)}>
                <div className="hf-stat-tile-top">
                    <span className="hf-stat-label">Level & XP</span>
                    <span className="hf-stat-icon" aria-hidden="true">
                        <Trophy className="w-4 h-4" />
                    </span>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="hf-stat-value-row">
                        <span className="hf-stat-value">Lv {level}</span>
                        <span className="hf-stat-sub">{totalXP} XP</span>
                    </div>
                    <ProgressBar value={xpProgress} label="Level progress" />
                </div>
            </motion.div>

            <motion.div className="hf-stat-tile" {...tileMotion(3)}>
                <div className="hf-stat-tile-top">
                    <span className="hf-stat-label">Earned Badges</span>
                    <span className="hf-stat-icon hf-stat-icon--info" aria-hidden="true">
                        <Award className="w-4 h-4" />
                    </span>
                </div>
                <div className="hf-stat-value-row">
                    <span className="hf-stat-value">{badgeCount}</span>
                    <span className="hf-stat-sub">Unlocked milestones</span>
                </div>
            </motion.div>
        </section>
    );
};

