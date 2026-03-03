import { useMemo } from 'react';
import { DailyLog } from '../types';
import { parseISO, differenceInDays, startOfDay } from 'date-fns';

export interface HabitStats {
    completedLogs: DailyLog[];
    missedLogs: DailyLog[];
    completionRate: number;
    totalXpEarned: number;
    daysTracked: number;
    daysSinceStart: number;
    /** Completion rate for the last 7 days */
    last7Rate: number;
    /** Completion rate for the 7 days prior to that */
    prev7Rate: number;
    /** True when performance is trending up */
    isImproving: boolean;
    /** Number of completions in the last 7 days */
    last7Completions: number;
    /** Number of completions in the 7 days before that */
    prev7Completions: number;
}

export function useHabitStats(logs: DailyLog[], habitCreatedAt?: string): HabitStats {
    return useMemo(() => {
        const completedLogs = logs.filter(l => l.completed);
        const missedLogs = logs.filter(l => !l.completed);
        const completionRate = logs.length > 0
            ? Math.round((completedLogs.length / logs.length) * 100)
            : 0;
        const totalXpEarned = logs.reduce((s, l) => s + (l.xpEarned ?? 0), 0);
        const daysTracked = logs.length;
        const daysSinceStart = habitCreatedAt
            ? Math.max(1, differenceInDays(new Date(), parseISO(habitCreatedAt)) + 1)
            : 1;

        const now = startOfDay(new Date());

        // Last-7 vs prev-7 comparison
        const last7Logs = logs.filter(l =>
            differenceInDays(now, startOfDay(parseISO(l.date))) < 7
        );
        const prev7Logs = logs.filter(l => {
            const d = differenceInDays(now, startOfDay(parseISO(l.date)));
            return d >= 7 && d < 14;
        });

        const last7Completions = last7Logs.filter(l => l.completed).length;
        const prev7Completions = prev7Logs.filter(l => l.completed).length;

        const last7Rate = last7Logs.length > 0
            ? Math.round((last7Completions / last7Logs.length) * 100)
            : 0;
        const prev7Rate = prev7Logs.length > 0
            ? Math.round((prev7Completions / prev7Logs.length) * 100)
            : 0;

        const isImproving = last7Logs.length >= 3 && prev7Logs.length >= 3
            && last7Rate > prev7Rate;

        return {
            completedLogs,
            missedLogs,
            completionRate,
            totalXpEarned,
            daysTracked,
            daysSinceStart,
            last7Rate,
            prev7Rate,
            isImproving,
            last7Completions,
            prev7Completions,
        };
    }, [logs, habitCreatedAt]);
}
