import { useMemo } from 'react';
import { DailyLog } from '../types';
import { format, parseISO, differenceInCalendarDays } from 'date-fns';

export interface StreakStats {
    currentStreak: number;
    longestStreak: number;
    /** Number of consecutive missed-or-absent days immediately before today */
    daysSinceLastCompletion: number;
    /** true when current streak is within 1 day of being broken */
    streakAtRisk: boolean;
}

/**
 * Derives streak statistics purely from the client-side logs array.
 * Falls back to `serverStreak` values (from the Habit document) when logs
 * haven't been loaded yet — that prevents a flicker to 0 on mount.
 */
export function useStreakCalculator(
    logs: DailyLog[],
    serverCurrentStreak = 0,
    serverLongestStreak = 0,
): StreakStats {
    return useMemo(() => {
        if (logs.length === 0) {
            return {
                currentStreak: serverCurrentStreak,
                longestStreak: serverLongestStreak,
                daysSinceLastCompletion: 0,
                streakAtRisk: false,
            };
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Build a map of dateStr -> completed for O(1) lookup
        const dateMap = new Map<string, boolean>();
        for (const log of logs) {
            const key = format(parseISO(log.date), 'yyyy-MM-dd');
            dateMap.set(key, log.completed);
        }

        // ── Current streak (walk backwards from today) ──
        let currentStreak = 0;
        let cursor = new Date(today);
        while (true) {
            const key = format(cursor, 'yyyy-MM-dd');
            if (dateMap.get(key) === true) {
                currentStreak++;
                cursor.setDate(cursor.getDate() - 1);
            } else {
                break;
            }
        }

        // ── Longest streak (scan all sorted dates) ──
        const sortedCompleted = logs
            .filter(l => l.completed)
            .map(l => format(parseISO(l.date), 'yyyy-MM-dd'))
            .sort();

        let longestStreak = 0;
        let tempStreak = 0;
        let prevDate: string | null = null;

        for (const d of sortedCompleted) {
            if (prevDate === null) {
                tempStreak = 1;
            } else {
                const diff = differenceInCalendarDays(
                    parseISO(d),
                    parseISO(prevDate),
                );
                if (diff === 1) {
                    tempStreak++;
                } else {
                    tempStreak = 1;
                }
            }
            longestStreak = Math.max(longestStreak, tempStreak);
            prevDate = d;
        }

        // Use max of server value (which may include data outside this window)
        longestStreak = Math.max(longestStreak, serverLongestStreak);

        // ── Days since last completion ──
        const lastCompleted = logs
            .filter(l => l.completed)
            .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())[0];

        const daysSinceLastCompletion = lastCompleted
            ? Math.max(0, differenceInCalendarDays(today, parseISO(lastCompleted.date)))
            : 999;

        return {
            currentStreak,
            longestStreak,
            daysSinceLastCompletion,
            streakAtRisk: currentStreak > 0 && daysSinceLastCompletion >= 1,
        };
    }, [logs, serverCurrentStreak, serverLongestStreak]);
}
