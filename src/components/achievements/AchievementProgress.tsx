import React from 'react';
import { ArrowUpRight, Crown } from 'lucide-react';
import { BadgeRarity } from '../../utils/achievementIcons';
import { ProgressBar, ProgressRing } from '../ui';
import { AchievementDef } from './achievementData';
import { BadgeEmblem } from './BadgeEmblem';

export interface AchievementProgressProps {
    unlockedCount: number;
    totalCount: number;
    completionPct: number;
    tierBreakdown: {
        rarity: BadgeRarity;
        label: string;
        earned: number;
        total: number;
    }[];
    nextToUnlock: AchievementDef | null;
    onInspectAchievement: (ach: AchievementDef) => void;
}

/**
 * Collection overview card presenting completion progress, real tier counts,
 * and the next milestone in the collection queue.
 */
export const AchievementProgress: React.FC<AchievementProgressProps> = ({
    unlockedCount,
    totalCount,
    completionPct,
    tierBreakdown,
    nextToUnlock,
    onInspectAchievement,
}) => {
    return (
        <section
            id="ach-overview"
            className="hf-ach-overview"
            aria-label="Achievement collection progress"
        >
            <div className="hf-ach-overview-ring">
                <ProgressRing
                    value={completionPct}
                    size={90}
                    strokeWidth={7}
                    label={`${completionPct}%`}
                    sublabel="done"
                />
            </div>

            <div className="hf-ach-overview-center">
                <ProgressBar
                    value={unlockedCount}
                    max={totalCount}
                    label={`Unlocked ${unlockedCount} of ${totalCount} milestones`}
                    showPercent
                />

                <div className="hf-ach-tier-strip" aria-label="Distribution by tier">
                    {tierBreakdown.map((tier) => (
                        <div key={tier.rarity} className="hf-ach-tier-stat">
                            <span className="hf-ach-tier-name">{tier.label}</span>
                            <span className="hf-ach-tier-count">
                                {tier.earned}/{tier.total}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {nextToUnlock ? (
                <button
                    type="button"
                    onClick={() => onInspectAchievement(nextToUnlock)}
                    className="hf-ach-next-box"
                    aria-label={`Inspect next milestone: ${nextToUnlock.name}`}
                >
                    <BadgeEmblem
                        badgeId={nextToUnlock.id}
                        rarity={nextToUnlock.rarity}
                        xp={nextToUnlock.xp}
                        locked
                        size="sm"
                    />
                    <div className="min-w-0 flex-1">
                        <div
                            className="hf-mono text-[11px] uppercase tracking-wider"
                            style={{ color: 'var(--hf-text-muted)' }}
                        >
                            Up Next · +{nextToUnlock.xp} XP
                        </div>
                        <div
                            className="text-sm font-semibold truncate"
                            style={{ color: 'var(--hf-text-primary)' }}
                        >
                            {nextToUnlock.name}
                        </div>
                        <div
                            className="text-xs truncate"
                            style={{ color: 'var(--hf-text-muted)' }}
                        >
                            {nextToUnlock.requirement}
                        </div>
                    </div>
                    <ArrowUpRight
                        className="w-4 h-4 flex-shrink-0"
                        style={{ color: 'var(--hf-accent-text)' }}
                        aria-hidden="true"
                    />
                </button>
            ) : (
                <button type="button" disabled className="hf-ach-next-box">
                    <span className="hf-ach-counter-icon" aria-hidden="true">
                        <Crown className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                        <div
                            className="hf-mono text-[11px] uppercase tracking-wider"
                            style={{ color: 'var(--hf-accent-text)' }}
                        >
                            Collection Complete
                        </div>
                        <div
                            className="text-sm font-semibold"
                            style={{ color: 'var(--hf-text-primary)' }}
                        >
                            All {totalCount} milestones unlocked
                        </div>
                    </div>
                </button>
            )}
        </section>
    );
};

