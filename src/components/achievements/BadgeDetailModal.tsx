import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CheckCircle2, Lock, Pause, RotateCw, Sparkles } from 'lucide-react';
import { Badge, Button, Modal } from '../ui';
import {
    AchievementDef,
    RARITY_BADGE_VARIANT,
    RARITY_DISPLAY_LABEL,
    formatEarnedDateLabel,
} from './achievementData';
import { BadgeEmblem, BadgeFaceMode } from './BadgeEmblem';

export interface BadgeDetailModalProps {
    achievement: AchievementDef | null;
    unlocked: boolean;
    earnedAt?: string;
    onClose: () => void;
}

/**
 * Collectible detail dialog presenting the rotating 3D medallion (front + reverse faces),
 * tier metadata, unlock status, earned date, and requirement details.
 */
export const BadgeDetailModal: React.FC<BadgeDetailModalProps> = ({
    achievement,
    unlocked,
    earnedAt,
    onClose,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const [faceMode, setFaceMode] = useState<BadgeFaceMode>(
        shouldReduceMotion ? 'front' : 'spin'
    );

    useEffect(() => {
        if (achievement) {
            setFaceMode(shouldReduceMotion ? 'front' : 'spin');
        }
    }, [achievement?.id, shouldReduceMotion]);

    const tierLabel = achievement ? `${RARITY_DISPLAY_LABEL[achievement.rarity]} Tier` : '';

    return (
        <Modal
            open={Boolean(achievement)}
            onClose={onClose}
            title={achievement?.name ?? ''}
            subtitle={achievement ? `${achievement.category} · ${tierLabel}` : undefined}
            size="sm"
            footer={
                <Button variant="secondary" onClick={onClose}>
                    Close
                </Button>
            }
        >
            {achievement && (
                <div className="flex flex-col gap-5">
                    <div className="hf-ach-modal-stage">
                        <BadgeEmblem
                            badgeId={achievement.id}
                            rarity={achievement.rarity}
                            xp={achievement.xp}
                            locked={!unlocked}
                            size="lg"
                            faceMode={faceMode}
                        />

                        <div className="hf-ach-modal-controls">
                            {!shouldReduceMotion && (
                                <Button
                                    size="sm"
                                    variant={faceMode === 'spin' ? 'primary' : 'secondary'}
                                    iconLeft={
                                        faceMode === 'spin' ? (
                                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                        ) : (
                                            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                                        )
                                    }
                                    onClick={() =>
                                        setFaceMode((prev) => (prev === 'spin' ? 'front' : 'spin'))
                                    }
                                    aria-pressed={faceMode === 'spin'}
                                >
                                    {faceMode === 'spin' ? 'Pause spin' : 'Auto rotate'}
                                </Button>
                            )}

                            <Button
                                size="sm"
                                variant={faceMode === 'front' ? 'primary' : 'secondary'}
                                onClick={() => setFaceMode('front')}
                                aria-pressed={faceMode === 'front'}
                            >
                                Front face
                            </Button>

                            <Button
                                size="sm"
                                variant={faceMode === 'back' ? 'primary' : 'secondary'}
                                onClick={() => setFaceMode('back')}
                                aria-pressed={faceMode === 'back'}
                            >
                                Reverse seal
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={RARITY_BADGE_VARIANT[achievement.rarity]}>
                            {tierLabel}
                        </Badge>
                        <Badge
                            variant={unlocked ? 'accent' : 'neutral'}
                            icon={<Sparkles className="w-3 h-3" aria-hidden="true" />}
                        >
                            +{achievement.xp} XP
                        </Badge>
                        {unlocked ? (
                            <Badge
                                variant="success"
                                icon={<CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                            >
                                Earned
                            </Badge>
                        ) : (
                            <Badge
                                variant="neutral"
                                icon={<Lock className="w-3 h-3" aria-hidden="true" />}
                            >
                                Locked
                            </Badge>
                        )}
                    </div>

                    <p
                        className="text-sm leading-relaxed"
                        style={{ color: 'var(--hf-text-secondary)' }}
                    >
                        {achievement.description}
                    </p>

                    <div
                        className="flex flex-col gap-2.5 pt-3 border-t"
                        style={{ borderColor: 'var(--hf-border-subtle)' }}
                    >
                        <div className="flex items-center justify-between gap-4 text-sm">
                            <span style={{ color: 'var(--hf-text-muted)' }}>Unlock condition</span>
                            <span
                                className="font-medium text-right"
                                style={{ color: 'var(--hf-text-primary)' }}
                            >
                                {achievement.requirement}
                            </span>
                        </div>

                        {unlocked && (
                            <div className="flex items-center justify-between gap-4 text-sm">
                                <span style={{ color: 'var(--hf-text-muted)' }}>Earned on</span>
                                <span
                                    className="hf-mono text-xs font-semibold"
                                    style={{ color: 'var(--hf-accent-text)' }}
                                >
                                    {formatEarnedDateLabel(earnedAt, 'MMMM d, yyyy')}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Modal>
    );
};
