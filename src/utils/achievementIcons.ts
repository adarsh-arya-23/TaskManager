import {
    Award,
    Brain,
    Crown,
    Flame,
    Leaf,
    Moon,
    Shield,
    Star,
    Sun,
    Target,
    Trophy,
    Zap,
    type LucideIcon,
} from 'lucide-react';

export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface AchievementVisualMeta {
    icon: LucideIcon;
    rarity: BadgeRarity;
    label: string;
}

const ACHIEVEMENT_VISUAL_MAP: Record<string, AchievementVisualMeta> = {
    'first-step': { icon: Leaf, rarity: 'common', label: 'Common' },
    'perfect-week': { icon: Star, rarity: 'common', label: 'Common' },
    '7-day-streak': { icon: Flame, rarity: 'rare', label: 'Rare' },
    'comeback-hero': { icon: Shield, rarity: 'rare', label: 'Rare' },
    '30-day-streak': { icon: Trophy, rarity: 'epic', label: 'Epic' },
    'habit-builder': { icon: Target, rarity: 'common', label: 'Common' },
    '100-day-streak': { icon: Award, rarity: 'legendary', label: 'Legendary' },
    'habit-master': { icon: Brain, rarity: 'epic', label: 'Epic' },
    'xp-grinder': { icon: Zap, rarity: 'rare', label: 'Rare' },
    perfectionist: { icon: Crown, rarity: 'legendary', label: 'Legendary' },
    'early-bird': { icon: Sun, rarity: 'common', label: 'Common' },
    'night-owl': { icon: Moon, rarity: 'common', label: 'Common' },
};

/**
 * Resolves a stored Badge ID to its Lucide icon and Botanical-Mineral rarity tier.
 * Replaces raw emoji icons saved in MongoDB user.badges without changing backend records.
 */
export function getAchievementVisual(badgeId?: string | null): AchievementVisualMeta {
    if (!badgeId) {
        return { icon: Award, rarity: 'common', label: 'Common' };
    }
    return ACHIEVEMENT_VISUAL_MAP[badgeId] ?? { icon: Award, rarity: 'common', label: 'Common' };
}

