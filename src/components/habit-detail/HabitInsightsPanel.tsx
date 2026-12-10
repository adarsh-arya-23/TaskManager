import React from 'react';
import { format, parseISO } from 'date-fns';
import {
    Activity,
    BarChart2,
    Bell,
    ClipboardList,
    Flame,
    Target,
    TrendingUp,
    Zap,
} from 'lucide-react';
import { Habit } from '../../types';
import { ProgressRing } from '../ui';

export interface HabitInsightsPanelProps {
    habit: Habit;
    logsCount: number;
    completedCount: number;
    missedCount: number;
    completionRate: number;
}

const DIFF_LABELS: Record<Habit['difficultyLevel'], string> = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
};

/**
 * Insights, overview telemetry, completion ring, and habit metadata rail.
 * Adapts cleanly from sticky right rail (>= 1360px) to responsive multi-column cards below.
 */
export const HabitInsightsPanel: React.FC<HabitInsightsPanelProps> = ({
    habit,
    logsCount,
    completedCount,
    missedCount,
    completionRate,
}) => {
    const overviewCells = [
        { label: 'Rate', value: `${completionRate.toFixed(0)}%`, tone: 'accent' as const },
        { label: 'Streak', value: `${habit.currentStreak}d`, tone: 'warning' as const },
        { label: 'Best', value: `${habit.longestStreak}d`, tone: 'accent' as const },
        { label: 'Total', value: habit.totalCompletions, tone: 'default' as const },
        { label: 'Missed', value: missedCount, tone: 'danger' as const },
        { label: 'XP/day', value: `+${habit.xpPerCompletion}`, tone: 'accent' as const },
    ];

    const detailRows = [
        { label: 'Goal cadence', value: habit.goalType === 'daily' ? 'Daily' : 'Weekly' },
        { label: 'Difficulty', value: DIFF_LABELS[habit.difficultyLevel] ?? 'Medium' },
        {
            label: 'Total XP earned',
            value: `${habit.xpPerCompletion * habit.totalCompletions} XP`,
        },
        { label: 'Started', value: format(parseISO(habit.createdAt), 'MMM d, yyyy') },
        ...(habit.reminderEnabled && habit.reminderTime
            ? [{ label: 'Reminder', value: habit.reminderTime }]
            : []),
    ];

    return (
        <aside className="hf-hd-rail" aria-label="Habit insights and details">
            {/* Overview Matrix */}
            <section className="hf-hd-card" aria-labelledby="hd-overview-heading">
                <div className="hf-hd-card-header">
                    <div className="hf-hd-card-title-group">
                        <span className="hf-hd-card-icon" aria-hidden="true">
                            <BarChart2 className="w-4 h-4" />
                        </span>
                        <h2 id="hd-overview-heading" className="hf-hd-card-title">
                            Overview
                        </h2>
                    </div>
                </div>

                <div className="hf-hd-matrix">
                    {overviewCells.map((cell) => (
                        <div key={cell.label} className="hf-hd-matrix-cell">
                            <div
                                className={`hf-hd-matrix-val ${
                                    cell.tone !== 'default'
                                        ? `hf-hd-matrix-val--${cell.tone}`
                                        : ''
                                }`.trim()}
                            >
                                {cell.value}
                            </div>
                            <div className="hf-hd-matrix-lbl">{cell.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Completion Ring */}
            <section className="hf-hd-card" aria-labelledby="hd-completion-heading">
                <div className="hf-hd-card-header">
                    <div className="hf-hd-card-title-group">
                        <span className="hf-hd-card-icon" aria-hidden="true">
                            <TrendingUp className="w-4 h-4" />
                        </span>
                        <h2 id="hd-completion-heading" className="hf-hd-card-title">
                            Completion
                        </h2>
                    </div>
                </div>

                <div className="hf-hd-ring-layout">
                    <ProgressRing
                        value={completionRate}
                        size={86}
                        strokeWidth={7}
                        label={`${completionRate.toFixed(0)}%`}
                        sublabel="done"
                    />

                    <div className="hf-hd-ring-breakdown">
                        <div>
                            <div
                                className="hf-mono text-sm font-semibold"
                                style={{ color: 'var(--hf-success-fg)' }}
                            >
                                {completedCount}
                            </div>
                            <div className="hf-hd-matrix-lbl">Done</div>
                        </div>
                        <div>
                            <div
                                className="hf-mono text-sm font-semibold"
                                style={{ color: 'var(--hf-danger-fg)' }}
                            >
                                {missedCount}
                            </div>
                            <div className="hf-hd-matrix-lbl">Missed</div>
                        </div>
                        <div>
                            <div
                                className="hf-mono text-sm font-semibold"
                                style={{ color: 'var(--hf-text-primary)' }}
                            >
                                {logsCount}
                            </div>
                            <div className="hf-hd-matrix-lbl">Total</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Habit Details */}
            <section className="hf-hd-card" aria-labelledby="hd-details-heading">
                <div className="hf-hd-card-header">
                    <div className="hf-hd-card-title-group">
                        <span className="hf-hd-card-icon" aria-hidden="true">
                            <Target className="w-4 h-4" />
                        </span>
                        <h2 id="hd-details-heading" className="hf-hd-card-title">
                            Details
                        </h2>
                    </div>
                </div>

                <div className="hf-hd-detail-list">
                    {detailRows.map((row) => (
                        <div key={row.label} className="hf-hd-detail-row">
                            <span className="hf-hd-detail-k">{row.label}</span>
                            <span className="hf-hd-detail-v">{row.value}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Actionable Insights */}
            <section
                className="hf-hd-card hf-hd-rail-insights-wide"
                aria-labelledby="hd-insights-heading"
            >
                <div className="hf-hd-card-header">
                    <div className="hf-hd-card-title-group">
                        <span className="hf-hd-card-icon" aria-hidden="true">
                            <Activity className="w-4 h-4" />
                        </span>
                        <h2 id="hd-insights-heading" className="hf-hd-card-title">
                            Insights
                        </h2>
                    </div>
                </div>

                <div className="hf-hd-insights-list">
                    {completionRate >= 80 && (
                        <div className="hf-hd-insight-row hf-hd-insight-row--success">
                            <Flame className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <span>Excellent consistency! You're in the top tier.</span>
                        </div>
                    )}

                    {completionRate >= 50 && completionRate < 80 && (
                        <div className="hf-hd-insight-row hf-hd-insight-row--warning">
                            <TrendingUp
                                className="w-4 h-4 flex-shrink-0 mt-0.5"
                                aria-hidden="true"
                            />
                            <span>Good progress. Aim for 5 more completions this week.</span>
                        </div>
                    )}

                    {completionRate < 50 && logsCount > 0 && (
                        <div className="hf-hd-insight-row hf-hd-insight-row--danger">
                            <Bell className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <span>Try scheduling a daily reminder to boost consistency.</span>
                        </div>
                    )}

                    {habit.currentStreak >= 7 && (
                        <div className="hf-hd-insight-row hf-hd-insight-row--success">
                            <Zap className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{habit.currentStreak}-day streak! You're unstoppable.</span>
                        </div>
                    )}

                    {habit.currentStreak === 0 && (
                        <div className="hf-hd-insight-row hf-hd-insight-row--danger">
                            <Target className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <span>Start a new streak today — it all begins with one day.</span>
                        </div>
                    )}

                    {logsCount === 0 && (
                        <div className="hf-hd-insight-row hf-hd-insight-row--info">
                            <ClipboardList
                                className="w-4 h-4 flex-shrink-0 mt-0.5"
                                aria-hidden="true"
                            />
                            <span>No data yet. Log your first completion to see insights.</span>
                        </div>
                    )}
                </div>
            </section>
        </aside>
    );
};

