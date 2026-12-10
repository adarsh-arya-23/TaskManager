import React from 'react';
import { format } from 'date-fns';
import { ArrowRight } from 'lucide-react';
import { Badge as BadgeRecord } from '../../types';
import { BadgeRarity, getAchievementVisual } from '../../utils/achievementIcons';
import { Badge, BadgeVariant } from '../ui';

export interface AchievementSpotlightProps {
    badges: BadgeRecord[];
    onViewAll: () => void;
}

const RARITY_BADGE_VARIANT: Record<BadgeRarity, BadgeVariant> = {
    common: 'neutral',
    rare: 'accent',
    epic: 'info',
    legendary: 'warning',
};

function formatEarnedDate(raw?: string): string | null {
    if (!raw) return null;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;
    return format(parsed, 'MMM d, yyyy');
}

/**
 * Secondary Dashboard shelf presenting earned Botanical-Mineral achievement medallions.
 * Only renders real badges stored on the authenticated user record.
 */
export const AchievementSpotlight: React.FC<AchievementSpotlightProps> = ({
    badges,
    onViewAll,
}) => {
    if (!badges || badges.length === 0) {
        return null;
    }

    const visibleBadges = badges.slice(0, 6);
    const overflowCount = Math.max(0, badges.length - 6);

    return (
        <section aria-labelledby="db-achievements-heading">
            <div className="hf-dash-sec-header">
                <div>
                    <h2 id="db-achievements-heading" className="hf-dash-sec-title">
                        Recent Achievements
                    </h2>
                    <p className="hf-dash-sec-sub">
                        {badges.length} {badges.length === 1 ? 'milestone' : 'milestones'} unlocked
                    </p>
                </div>

                <button
                    id="db-view-achievements"
                    type="button"
                    onClick={onViewAll}
                    className="hf-dash-link-btn"
                >
                    <span>View all</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
            </div>

            <div className="hf-ach-shelf">
                {visibleBadges.map((badge, idx) => {
                    const visual = getAchievementVisual(badge.id);
                    const IconComp = visual.icon;
                    const earnedLabel = formatEarnedDate(badge.earnedAt);

                    return (
                        <article
                            key={`${badge.id}-${idx}`}
                            className="hf-ach-tile"
                            aria-label={badge.name}
                        >
                            <div className="hf-ach-tile-top">
                                <span
                                    className={`hf-ach-icon-well hf-ach-icon-well--${visual.rarity}`}
                                    aria-hidden="true"
                                >
                                    <IconComp className="w-4 h-4" />
                                </span>
                                <Badge variant={RARITY_BADGE_VARIANT[visual.rarity]}>
                                    {visual.label}
                                </Badge>
                            </div>

                            <div className="hf-ach-tile-name">{badge.name}</div>
                            <p className="hf-ach-tile-desc">{badge.description}</p>

                            {earnedLabel && (
                                <span
                                    className="hf-mono text-[11px] mt-auto pt-1"
                                    style={{ color: 'var(--hf-text-muted)' }}
                                >
                                    Earned {earnedLabel}
                                </span>
                            )}
                        </article>
                    );
                })}

                {overflowCount > 0 && (
                    <button
                        type="button"
                        onClick={onViewAll}
                        className="hf-ach-more-tile"
                    >
                        <span
                            className="hf-mono text-lg font-semibold"
                            style={{ color: 'var(--hf-accent-text)' }}
                        >
                            +{overflowCount}
                        </span>
                        <span
                            className="text-xs font-medium"
                            style={{ color: 'var(--hf-text-muted)' }}
                        >
                            more badges
                        </span>
                    </button>
                )}
            </div>
        </section>
    );
};

