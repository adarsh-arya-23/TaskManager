import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { Badge } from '../ui';
import {
    AchievementDef,
    RARITY_BADGE_VARIANT,
    RARITY_DISPLAY_LABEL,
    formatEarnedDateLabel,
} from './achievementData';
import { BadgeEmblem } from './BadgeEmblem';

export interface AchievementCardProps {
    achievement: AchievementDef;
    unlocked: boolean;
    earnedAt?: string;
    index: number;
    onSelect: (ach: AchievementDef) => void;
}

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Selectable collectible card for an individual milestone.
 */
export const AchievementCard: React.FC<AchievementCardProps> = ({
    achievement,
    unlocked,
    earnedAt,
    index,
    onSelect,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const earnedLabel = formatEarnedDateLabel(earnedAt, 'MMM d, yyyy');

    return (
        <motion.button
            type="button"
            onClick={() => onSelect(achievement)}
            className={`hf-ach-card hf-ach-card--${achievement.rarity} ${
                unlocked ? '' : 'hf-ach-card--locked'
            }`.trim()}
            aria-label={`Inspect ${achievement.name} (${RARITY_DISPLAY_LABEL[achievement.rarity]}, ${
                unlocked ? 'Earned' : 'Locked'
            })`}
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={
                shouldReduceMotion
                    ? undefined
                    : { duration: 0.25, delay: Math.min(index, 8) * 0.035, ease: CARD_EASE }
            }
        >
            <div className="hf-ach-card-top">
                <BadgeEmblem
                    badgeId={achievement.id}
                    rarity={achievement.rarity}
                    xp={achievement.xp}
                    locked={!unlocked}
                    size="md"
                    faceMode="front"
                />

                <div className="hf-ach-card-badges">
                    <Badge variant={RARITY_BADGE_VARIANT[achievement.rarity]}>
                        {RARITY_DISPLAY_LABEL[achievement.rarity]}
                    </Badge>
                    <Badge
                        variant={unlocked ? 'accent' : 'neutral'}
                        icon={<Sparkles className="w-3 h-3" aria-hidden="true" />}
                    >
                        +{achievement.xp} XP
                    </Badge>
                </div>
            </div>

            <div>
                <div
                    className="hf-mono text-[11px] uppercase tracking-wider mb-1"
                    style={{ color: 'var(--hf-text-muted)' }}
                >
                    {achievement.category}
                </div>
                <h3 className="hf-ach-card-name">{achievement.name}</h3>
            </div>

            <p className="hf-ach-card-desc">{achievement.description}</p>

            {unlocked ? (
                <div className="hf-ach-card-foot">
                    <span>{earnedLabel === 'Earned recently' ? earnedLabel : `Earned ${earnedLabel}`}</span>
                    <CheckCircle2
                        className="w-4 h-4 flex-shrink-0"
                        style={{ color: 'var(--hf-accent-text)' }}
                        aria-hidden="true"
                    />
                </div>
            ) : (
                <div className="hf-ach-lockbox">
                    <Lock
                        className="w-3.5 h-3.5 flex-shrink-0 mt-0.5"
                        style={{ color: 'var(--hf-text-muted)' }}
                        aria-hidden="true"
                    />
                    <span>{achievement.requirement}</span>
                </div>
            )}
        </motion.button>
    );
};
