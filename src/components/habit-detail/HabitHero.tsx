import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
    ArrowLeft,
    BarChart2,
    Bell,
    Calendar,
    Download,
    FileText,
    Share2,
} from 'lucide-react';
import { Habit } from '../../types';
import { getHabitIcon } from '../../utils/habitIcons';
import { Badge, BadgeVariant, Tooltip } from '../ui';

export interface HabitHeroProps {
    habit: Habit;
    onBack: () => void;
    onExportPDF: () => void;
    onExportCSV: () => void;
    onShare: () => void;
    exportingFormat?: 'pdf' | 'csv' | null;
}

const DIFFICULTY_META: Record<
    Habit['difficultyLevel'],
    { label: string; variant: BadgeVariant }
> = {
    easy: { label: 'Easy', variant: 'success' },
    medium: { label: 'Medium', variant: 'accent' },
    hard: { label: 'Hard', variant: 'warning' },
};

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Editorial header card for a single habit, pairing navigation, real Lucide icon emblem,
 * always-visible metadata pills, and export controls.
 */
export const HabitHero: React.FC<HabitHeroProps> = ({
    habit,
    onBack,
    onExportPDF,
    onExportCSV,
    onShare,
    exportingFormat = null,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const HabitIcon = getHabitIcon(habit.icon);
    const GoalIcon = habit.goalType === 'weekly' ? BarChart2 : Calendar;
    const diff = DIFFICULTY_META[habit.difficultyLevel] ?? DIFFICULTY_META.medium;

    return (
        <motion.header
            id="overview"
            className="hf-hd-hero"
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { duration: 0.3, ease: HERO_EASE }}
        >
            <div className="hf-hd-hero-top">
                <button
                    id="hd-back-btn"
                    type="button"
                    onClick={onBack}
                    className="hf-hd-back-btn"
                    aria-label="Back to Dashboard"
                >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back to Dashboard</span>
                </button>

                <div className="hf-hd-exports" role="group" aria-label="Export habit report">
                    <Tooltip content="Download PDF progress report">
                        <button
                            id="hd-export-pdf"
                            type="button"
                            onClick={onExportPDF}
                            disabled={exportingFormat !== null}
                            aria-busy={exportingFormat === 'pdf'}
                            className="hf-hd-export-btn"
                            aria-label="Download PDF"
                        >
                            <FileText
                                className="w-4 h-4"
                                style={{ color: 'var(--hf-accent-text)' }}
                                aria-hidden="true"
                            />
                            <span>{exportingFormat === 'pdf' ? 'Saving...' : 'PDF'}</span>
                        </button>
                    </Tooltip>

                    <Tooltip content="Download CSV log history">
                        <button
                            id="hd-export-csv"
                            type="button"
                            onClick={onExportCSV}
                            disabled={exportingFormat !== null}
                            aria-busy={exportingFormat === 'csv'}
                            className="hf-hd-export-btn"
                            aria-label="Download CSV"
                        >
                            <Download
                                className="w-4 h-4"
                                style={{ color: 'var(--hf-accent-text)' }}
                                aria-hidden="true"
                            />
                            <span>{exportingFormat === 'csv' ? 'Saving...' : 'CSV'}</span>
                        </button>
                    </Tooltip>

                    <Tooltip content="Copy shareable text summary">
                        <button
                            id="hd-export-share"
                            type="button"
                            onClick={onShare}
                            className="hf-hd-export-btn"
                            aria-label="Share report"
                        >
                            <Share2
                                className="w-4 h-4"
                                style={{ color: 'var(--hf-info-fg)' }}
                                aria-hidden="true"
                            />
                            <span>Share</span>
                        </button>
                    </Tooltip>
                </div>
            </div>

            <div className="hf-hd-hero-body">
                <div className="hf-hd-identity">
                    <span className="hf-hd-emblem" aria-hidden="true">
                        <HabitIcon className="w-6 h-6" />
                    </span>

                    <div className="min-w-0">
                        <div className="hf-hd-category">{habit.category}</div>
                        <h1 className="hf-hd-title">{habit.name}</h1>
                        <p className="hf-hd-desc">{habit.description}</p>
                    </div>
                </div>

                <div className="hf-hd-meta-pills">
                    <Badge variant={diff.variant}>
                        <span>{diff.label}</span>
                        <span>+{habit.xpPerCompletion} XP</span>
                    </Badge>

                    <Badge
                        variant="neutral"
                        icon={<GoalIcon className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                        {habit.goalType === 'weekly' ? 'Weekly' : 'Daily'}
                    </Badge>

                    {habit.reminderEnabled && habit.reminderTime && (
                        <Badge
                            variant="info"
                            icon={<Bell className="w-3.5 h-3.5" aria-hidden="true" />}
                        >
                            {habit.reminderTime}
                        </Badge>
                    )}
                </div>
            </div>
        </motion.header>
    );
};

