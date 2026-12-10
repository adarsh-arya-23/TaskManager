import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Crown, Lock, Shield, Star, Zap } from 'lucide-react';
import { BadgeRarity, getAchievementVisual } from '../../utils/achievementIcons';

export type BadgeEmblemSize = 'sm' | 'md' | 'lg';
export type BadgeFaceMode = 'spin' | 'front' | 'back';

export interface BadgeEmblemProps {
    badgeId: string;
    rarity?: BadgeRarity;
    xp?: number;
    locked?: boolean;
    size?: BadgeEmblemSize;
    faceMode?: BadgeFaceMode;
}

const TIER_CREST_ICON: Record<BadgeRarity, React.ComponentType<{ className?: string }>> = {
    common: Shield,
    rare: Star,
    epic: Zap,
    legendary: Crown,
};

const ICON_SIZE_CLASSES: Record<BadgeEmblemSize, string> = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-11 h-11',
};

const CREST_SIZE_CLASSES: Record<BadgeEmblemSize, string> = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-5 h-5',
};

const MEDALLION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Dimensional Botanical-Mineral collectible medallion with deliberately designed
 * front (symbol + rim) and reverse (tier crest + XP mint stamp + guilloche ring) faces.
 */
export const BadgeEmblem: React.FC<BadgeEmblemProps> = ({
    badgeId,
    rarity,
    xp,
    locked = false,
    size = 'md',
    faceMode = 'front',
}) => {
    const shouldReduceMotion = useReducedMotion();
    const visual = getAchievementVisual(badgeId);
    const SymbolIcon = visual.icon;
    const resolvedRarity = rarity ?? visual.rarity;
    const TierCrest = TIER_CREST_ICON[resolvedRarity];

    const effectiveMode: BadgeFaceMode =
        shouldReduceMotion && faceMode === 'spin' ? 'front' : faceMode;

    const animateProps =
        effectiveMode === 'spin'
            ? {
                  rotateY: [0, 360],
              }
            : {
                  rotateY: effectiveMode === 'back' ? 180 : 0,
              };

    const transitionProps =
        effectiveMode === 'spin'
            ? {
                  duration: 10,
                  repeat: Infinity,
                  ease: 'linear' as const,
              }
            : {
                  duration: shouldReduceMotion ? 0 : 0.55,
                  ease: MEDALLION_EASE,
              };

    const showBackDetails = size === 'lg' || effectiveMode !== 'front';

    return (
        <div
            className={`hf-medallion-scene hf-medallion-scene--${size} hf-medallion--${resolvedRarity} ${
                locked ? 'hf-medallion--locked' : ''
            }`.trim()}
            aria-hidden="true"
        >
            <motion.div
                className="hf-medallion-stage"
                initial={false}
                animate={animateProps}
                transition={transitionProps}
            >
                {/* Front Face */}
                <div className="hf-medallion-face hf-medallion-face--front">
                    <span className="hf-medallion-inner-ring" />
                    <SymbolIcon className={ICON_SIZE_CLASSES[size]} />
                    {locked && size !== 'sm' && (
                        <span className="hf-medallion-lock-chip">
                            <Lock className="w-2.5 h-2.5" />
                        </span>
                    )}
                </div>

                {/* Reverse Face — Engraved Mint Seal */}
                <div className="hf-medallion-face hf-medallion-face--back">
                    <span className="hf-medallion-guilloche" />
                    <TierCrest className={CREST_SIZE_CLASSES[size]} />
                    {showBackDetails && (
                        <>
                            {typeof xp === 'number' && (
                                <span className="hf-medallion-back-xp mt-1">+{xp} XP</span>
                            )}
                            {size === 'lg' && (
                                <span className="hf-medallion-back-tier mt-0.5">
                                    {locked ? 'Locked' : resolvedRarity}
                                </span>
                            )}
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

