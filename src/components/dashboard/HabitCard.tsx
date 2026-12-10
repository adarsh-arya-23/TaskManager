import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
    ArrowUpRight,
    BarChart2,
    Bell,
    Calendar,
    Flame,
    Plus,
    Trash2,
} from 'lucide-react';
import { Habit } from '../../types';
import { getHabitIcon } from '../../utils/habitIcons';
import { Badge, Tooltip } from '../ui';

export interface HabitCardProps {
    habit: Habit;
    index: number;
    onOpen: (habitId: string) => void;
    onRequestDelete: (habit: Habit) => void;
}

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Primary Habit card for the Dashboard collection.
 * Preserves full-card navigation to /habit/:habitId alongside an accessible standalone delete control.
 */
export const HabitCard: React.FC<HabitCardProps> = ({
    habit,
    index,
    onOpen,
    onRequestDelete,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const IconComp = getHabitIcon(habit.icon);
    const hasStreak = habit.currentStreak > 0;
    const GoalIcon = habit.goalType === 'weekly' ? BarChart2 : Calendar;

    return (
        <motion.article
            className="hf-habit-card"
            aria-label={habit.name}
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={
                shouldReduceMotion
                    ? undefined
                    : { duration: 0.28, delay: Math.min(index, 6) * 0.04, ease: CARD_EASE }
            }
        >
            <div className="hf-habit-card-top">
                <span className="hf-habit-icon-box" aria-hidden="true">
                    <IconComp className="w-5 h-5" />
                </span>

                <div className="hf-habit-card-controls">
                    <Badge
                        variant={hasStreak ? 'warning' : 'neutral'}
                        icon={<Flame className="w-3 h-3" aria-hidden="true" />}
                    >
                        {habit.currentStreak}d streak
                    </Badge>

                    <Tooltip content="Delete habit">
                        <button
                            id={`db-delete-${habit._id}`}
                            type="button"
                            className="hf-habit-delete-btn"
                            aria-label={`Delete ${habit.name}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onRequestDelete(habit);
                            }}
                        >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                    </Tooltip>
                </div>
            </div>

            <div className="hf-habit-category">{habit.category}</div>

            <h3 className="hf-habit-title">
                <button
                    type="button"
                    className="hf-habit-open-btn"
                    onClick={() => onOpen(habit._id)}
                >
                    {habit.name}
                </button>
            </h3>

            <p className="hf-habit-desc">{habit.description}</p>

            <div className="hf-habit-meta-row">
                <Badge
                    variant="neutral"
                    icon={<GoalIcon className="w-3 h-3" aria-hidden="true" />}
                >
                    {habit.goalType === 'weekly' ? 'Weekly' : 'Daily'}
                </Badge>
                <Badge variant="accent">
                    <span className="capitalize">{habit.difficultyLevel}</span>
                    <span>+{habit.xpPerCompletion} XP</span>
                </Badge>
                {habit.reminderEnabled && habit.reminderTime && (
                    <Badge
                        variant="neutral"
                        icon={<Bell className="w-3 h-3" aria-hidden="true" />}
                    >
                        {habit.reminderTime}
                    </Badge>
                )}
            </div>

            <div className="hf-habit-footer">
                <div className="flex items-center gap-4">
                    <div className="hf-habit-metric">
                        <span className="hf-habit-metric-lbl">Best</span>
                        <span className="hf-habit-metric-val">{habit.longestStreak}d</span>
                    </div>
                    <div className="hf-habit-metric">
                        <span className="hf-habit-metric-lbl">Total</span>
                        <span className="hf-habit-metric-val">{habit.totalCompletions}</span>
                    </div>
                </div>

                <span className="hf-habit-open-cue" aria-hidden="true">
                    <ArrowUpRight className="w-4 h-4" />
                </span>
            </div>
        </motion.article>
    );
};

export interface AddHabitCardProps {
    onCreate: () => void;
}

/**
 * Dashed collection card inviting the user to add another habit.
 */
export const AddHabitCard: React.FC<AddHabitCardProps> = ({ onCreate }) => (
    <button
        id="db-add-card"
        type="button"
        onClick={onCreate}
        className="hf-add-habit-card"
    >
        <span className="hf-add-habit-plus" aria-hidden="true">
            <Plus className="w-5 h-5" />
        </span>
        <span
            className="text-sm font-semibold"
            style={{ color: 'var(--hf-text-primary)' }}
        >
            Add New Habit
        </span>
        <span
            className="text-xs"
            style={{ color: 'var(--hf-text-muted)' }}
        >
            Start from a template or custom cadence
        </span>
    </button>
);

