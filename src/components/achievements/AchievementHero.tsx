import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, Sparkles, TrendingUp, Trophy } from 'lucide-react';

export interface AchievementHeroProps {
    username?: string;
    unlockedCount: number;
    totalCount: number;
    xpFromAchievements: number;
    completionPct: number;
}

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Editorial introduction for the HabitFlow Achievement Collection displaying
 * verified user collection counts and achievement XP.
 */
export const AchievementHero: React.FC<AchievementHeroProps> = ({
    username,
    unlockedCount,
    totalCount,
    xpFromAchievements,
    completionPct,
}) => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.header
            className="hf-ach-hero"
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { duration: 0.3, ease: HERO_EASE }}
        >
            <div>
                <div className="hf-ach-eyebrow">
                    <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Milestone Collection{username ? ` · ${username}` : ''}</span>
                </div>

                <h1 className="hf-ach-title">
                    Your <em>Achievements</em>
                </h1>

                <p className="hf-ach-subtitle">
                    Botanical-mineral medallions earned through real streaks, consistency, and completed daily habits. Select any badge to inspect its front and reverse seal.
                </p>
            </div>

            <div className="hf-ach-hero-counters" aria-label="Collection summary">
                <div className="hf-ach-counter-pill">
                    <span className="hf-ach-counter-icon" aria-hidden="true">
                        <Award className="w-4 h-4" />
                    </span>
                    <div>
                        <div className="hf-ach-counter-val">
                            {unlockedCount}/{totalCount}
                        </div>
                        <div className="hf-ach-counter-lbl">Earned</div>
                    </div>
                </div>

                <div className="hf-ach-counter-pill">
                    <span className="hf-ach-counter-icon" aria-hidden="true">
                        <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                        <div className="hf-ach-counter-val">{xpFromAchievements} XP</div>
                        <div className="hf-ach-counter-lbl">Badge XP</div>
                    </div>
                </div>

                <div className="hf-ach-counter-pill">
                    <span className="hf-ach-counter-icon" aria-hidden="true">
                        <TrendingUp className="w-4 h-4" />
                    </span>
                    <div>
                        <div className="hf-ach-counter-val">{completionPct}%</div>
                        <div className="hf-ach-counter-lbl">Complete</div>
                    </div>
                </div>
            </div>
        </motion.header>
    );
};

