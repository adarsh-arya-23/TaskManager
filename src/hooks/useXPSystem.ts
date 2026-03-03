import { useMemo } from 'react';

export const XP_PER_LEVEL = 500;

export interface XPSystemResult {
    userLevel: number;
    userTotalXp: number;
    xpIntoLevel: number;
    xpToNextLevel: number;
    levelPct: number;
    /** XP projected over next 30 days at current pace */
    projectedXpIn30Days: number;
    /** Estimated days to reach next level from THIS habit alone */
    daysToNextLevel: number | null;
    /** Glow class to apply when close to level-up (> 85% of the way there) */
    nearLevelUp: boolean;
}

export function useXPSystem(
    userTotalXp: number,
    userLevel: number,
    completionRate: number,       // 0-100
    xpPerCompletion: number,
): XPSystemResult {
    return useMemo(() => {
        const xpIntoLevel = userTotalXp % XP_PER_LEVEL;
        const xpToNextLevel = XP_PER_LEVEL - xpIntoLevel;
        const levelPct = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);

        const dailyRate = completionRate / 100;
        const projectedXpIn30Days = Math.round(dailyRate * 30 * xpPerCompletion);

        const dailyXpFromHabit = dailyRate * xpPerCompletion;
        const daysToNextLevel = dailyXpFromHabit > 0
            ? Math.ceil(xpToNextLevel / dailyXpFromHabit)
            : null;

        return {
            userLevel,
            userTotalXp,
            xpIntoLevel,
            xpToNextLevel,
            levelPct,
            projectedXpIn30Days,
            daysToNextLevel,
            nearLevelUp: levelPct >= 85,
        };
    }, [userTotalXp, userLevel, completionRate, xpPerCompletion]);
}
