import { User } from '../../types';

export interface PlatformStats {
    totalUsers: number;
    totalHabits: number;
    totalLogs: number;
    completedLogs: number;
    completionRate: string | number;
    newUsers: number;
    activeUsers: number;
    habitsByCategory: { _id: string; count: number }[];
}

export interface RecentActivityLog {
    _id: string;
    date: string;
    completed: boolean;
    xpEarned: number;
    createdAt: string;
    userId?: {
        _id?: string;
        username?: string;
        email?: string;
    } | null;
    habitId?: {
        _id?: string;
        name?: string;
        category?: string;
    } | null;
}

export type AdminUserRecord = User & {
    profilePicture?: string;
};

export type RoleFilter = 'all' | 'admin' | 'user';

export const ADMIN_PAGE_SIZE = 8;

/** Botanical step palette for category bars (zero rainbow neon hues). */
export const ADMIN_CATEGORY_COLORS = [
    '#10B981',
    '#047857',
    '#0D9488',
    '#34D399',
    '#065F46',
    '#14B8A6',
    '#0F766E',
    '#059669',
];

export function getUserInitials(username?: string): string {
    if (!username) return '?';
    const trimmed = username.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

