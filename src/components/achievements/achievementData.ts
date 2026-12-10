import { format, parseISO } from 'date-fns';
import { BadgeRarity } from '../../utils/achievementIcons';
import { BadgeVariant } from '../ui';

export interface AchievementDef {
    id: string;
    name: string;
    description: string;
    requirement: string;
    xp: number;
    rarity: BadgeRarity;
    category: string;
}

export const RARITY_ORDER: { rarity: BadgeRarity; label: string }[] = [
    { rarity: 'common', label: 'Common' },
    { rarity: 'rare', label: 'Rare' },
    { rarity: 'epic', label: 'Epic' },
    { rarity: 'legendary', label: 'Legendary' },
];

export const RARITY_BADGE_VARIANT: Record<BadgeRarity, BadgeVariant> = {
    common: 'neutral',
    rare: 'info',
    epic: 'accent',
    legendary: 'success',
};

export const RARITY_DISPLAY_LABEL: Record<BadgeRarity, string> = {
    common: 'Common',
    rare: 'Rare',
    epic: 'Epic',
    legendary: 'Legendary',
};

export function formatEarnedDateLabel(
    earnedAt?: string,
    pattern = 'MMM d, yyyy'
): string {
    if (!earnedAt) return 'Earned recently';
    const parsedIso = parseISO(earnedAt);
    if (!Number.isNaN(parsedIso.getTime())) {
        return format(parsedIso, pattern);
    }
    const fallback = new Date(earnedAt);
    if (!Number.isNaN(fallback.getTime())) {
        return format(fallback, pattern);
    }
    return 'Earned recently';
}

export const ALL_ACHIEVEMENTS: AchievementDef[] = [
    {
        id: 'first-step',
        name: 'First Step',
        description: 'Completed your very first habit log.',
        requirement: 'Log 1 habit completion',
        xp: 10,
        rarity: 'common',
        category: 'Getting Started',
    },
    {
        id: 'perfect-week',
        name: 'Perfect Week',
        description: 'Completed habits every day for 7 days.',
        requirement: 'Complete 7 days total',
        xp: 50,
        rarity: 'common',
        category: 'Consistency',
    },
    {
        id: '7-day-streak',
        name: '7-Day Warrior',
        description: 'Maintained a 7-day streak — momentum is building!',
        requirement: 'Maintain a 7-day streak',
        xp: 100,
        rarity: 'rare',
        category: 'Streaks',
    },
    {
        id: 'comeback-hero',
        name: 'Comeback Hero',
        description: 'Returned strong after missing 3+ days.',
        requirement: '3+ day streak after missing 3+ days',
        xp: 75,
        rarity: 'rare',
        category: 'Resilience',
    },
    {
        id: '30-day-streak',
        name: 'Monthly Master',
        description: '30 consecutive days — you are unstoppable.',
        requirement: 'Maintain a 30-day streak',
        xp: 300,
        rarity: 'epic',
        category: 'Streaks',
    },
    {
        id: 'habit-builder',
        name: 'Habit Builder',
        description: 'Created 5 different habits to track.',
        requirement: 'Create 5 habits',
        xp: 80,
        rarity: 'common',
        category: 'Exploration',
    },
    {
        id: '100-day-streak',
        name: 'Century Champion',
        description: '100 days of unwavering consistency.',
        requirement: 'Maintain a 100-day streak',
        xp: 1000,
        rarity: 'legendary',
        category: 'Streaks',
    },
    {
        id: 'habit-master',
        name: 'Habit Master',
        description: 'Running 10 different habits simultaneously.',
        requirement: 'Create 10 habits',
        xp: 200,
        rarity: 'epic',
        category: 'Exploration',
    },
    {
        id: 'xp-grinder',
        name: 'XP Grinder',
        description: 'Accumulated over 500 total XP.',
        requirement: 'Earn 500 XP total',
        xp: 150,
        rarity: 'rare',
        category: 'XP',
    },
    {
        id: 'perfectionist',
        name: 'Perfectionist',
        description: '100% completion rate over 30 days.',
        requirement: '100% completion for 30 consecutive days',
        xp: 500,
        rarity: 'legendary',
        category: 'Consistency',
    },
    {
        id: 'early-bird',
        name: 'Early Bird',
        description: 'Completed 10 habits before 8 AM.',
        requirement: 'Complete 10 habits before 8 AM',
        xp: 60,
        rarity: 'common',
        category: 'Lifestyle',
    },
    {
        id: 'night-owl',
        name: 'Night Owl',
        description: 'Completed 10 habits after 10 PM.',
        requirement: 'Complete 10 habits after 10 PM',
        xp: 60,
        rarity: 'common',
        category: 'Lifestyle',
    },
];
