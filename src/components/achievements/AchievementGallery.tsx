import React from 'react';
import { Award, Filter, Lock, RotateCcw, Trophy } from 'lucide-react';
import { BadgeRarity } from '../../utils/achievementIcons';
import { Badge, Button, EmptyState } from '../ui';
import { AchievementDef } from './achievementData';
import { AchievementCard } from './AchievementCard';

export type StatusFilter = 'all' | 'earned' | 'locked';
export type TierFilter = 'all' | BadgeRarity;

export interface AchievementGalleryProps {
    allAchievements: AchievementDef[];
    earnedMap: Map<string, string | undefined>;
    statusFilter: StatusFilter;
    tierFilter: TierFilter;
    onStatusChange: (next: StatusFilter) => void;
    onTierChange: (next: TierFilter) => void;
    onSelectAchievement: (ach: AchievementDef) => void;
    onReturnDashboard: () => void;
}

const TIER_OPTIONS: { id: TierFilter; label: string }[] = [
    { id: 'all', label: 'All Tiers' },
    { id: 'common', label: 'Common' },
    { id: 'rare', label: 'Rare' },
    { id: 'epic', label: 'Epic' },
    { id: 'legendary', label: 'Legendary' },
];

/**
 * Filterable collectible gallery organizing earned and locked achievements
 * with live status/tier counts and accessible empty states.
 */
export const AchievementGallery: React.FC<AchievementGalleryProps> = ({
    allAchievements,
    earnedMap,
    statusFilter,
    tierFilter,
    onStatusChange,
    onTierChange,
    onSelectAchievement,
    onReturnDashboard,
}) => {
    const statusScoped = allAchievements.filter((ach) => {
        const isEarned = earnedMap.has(ach.id);
        if (statusFilter === 'earned') return isEarned;
        if (statusFilter === 'locked') return !isEarned;
        return true;
    });

    const filtered = statusScoped.filter(
        (ach) => tierFilter === 'all' || ach.rarity === tierFilter
    );

    const unlockedFiltered = filtered.filter((a) => earnedMap.has(a.id));
    const lockedFiltered = filtered.filter((a) => !earnedMap.has(a.id));

    const earnedTotalCount = allAchievements.filter((a) => earnedMap.has(a.id)).length;
    const lockedTotalCount = allAchievements.length - earnedTotalCount;

    const resetFilters = () => {
        onStatusChange('all');
        onTierChange('all');
    };

    return (
        <section aria-label="Achievement gallery">
            {/* Filter Controls */}
            <div className="hf-ach-toolbar mb-5">
                <div
                    className="hf-ach-filter-scroll"
                    role="group"
                    aria-label="Filter achievements by status"
                >
                    {[
                        { id: 'all' as const, label: 'All', count: allAchievements.length },
                        { id: 'earned' as const, label: 'Earned', count: earnedTotalCount },
                        { id: 'locked' as const, label: 'Locked', count: lockedTotalCount },
                    ].map((opt) => {
                        const active = statusFilter === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onStatusChange(opt.id)}
                                className={`hf-ach-filter-pill ${
                                    active ? 'hf-ach-filter-pill--active' : ''
                                }`}
                            >
                                <span>{opt.label}</span>
                                <span className="hf-ach-filter-cnt">{opt.count}</span>
                            </button>
                        );
                    })}
                </div>

                <div
                    className="hf-ach-filter-scroll"
                    role="group"
                    aria-label="Filter achievements by tier"
                >
                    {TIER_OPTIONS.map((opt) => {
                        const active = tierFilter === opt.id;
                        const count =
                            opt.id === 'all'
                                ? statusScoped.length
                                : statusScoped.filter((a) => a.rarity === opt.id).length;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onTierChange(opt.id)}
                                className={`hf-ach-filter-pill ${
                                    active ? 'hf-ach-filter-pill--active' : ''
                                }`}
                            >
                                <span>{opt.label}</span>
                                <span className="hf-ach-filter-cnt">{count}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Results */}
            {filtered.length === 0 ? (
                <EmptyState
                    icon={<Filter className="w-6 h-6" aria-hidden="true" />}
                    title="No matching achievements"
                    description="No milestones match the selected status and tier combination."
                    action={
                        <Button
                            variant="secondary"
                            iconLeft={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
                            onClick={resetFilters}
                        >
                            Reset filters
                        </Button>
                    }
                />
            ) : (
                <div className="flex flex-col gap-6">
                    {statusFilter === 'all' &&
                        tierFilter === 'all' &&
                        unlockedFiltered.length === 0 && (
                            <EmptyState
                                icon={<Trophy className="w-7 h-7" aria-hidden="true" />}
                                title="Your first milestone awaits"
                                description="Complete daily check-ins on any habit to unlock botanical-mineral medallions and earn achievement XP."
                                action={
                                    <Button variant="primary" pill onClick={onReturnDashboard}>
                                        Return to Dashboard
                                    </Button>
                                }
                            />
                        )}

                    {(statusFilter === 'all' || statusFilter === 'earned') &&
                        unlockedFiltered.length > 0 && (
                            <div>
                                <div className="hf-ach-section-head">
                                    <div className="hf-ach-section-title-row">
                                        <span className="hf-ach-section-icon" aria-hidden="true">
                                            <Award className="w-4 h-4" />
                                        </span>
                                        <h2 className="hf-ach-section-title">Unlocked Collection</h2>
                                    </div>
                                    <Badge variant="accent">{unlockedFiltered.length}</Badge>
                                </div>

                                <div id="ach-unlocked-grid" className="hf-ach-grid">
                                    {unlockedFiltered.map((ach, idx) => (
                                        <AchievementCard
                                            key={ach.id}
                                            achievement={ach}
                                            unlocked
                                            earnedAt={earnedMap.get(ach.id)}
                                            index={idx}
                                            onSelect={onSelectAchievement}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                    {statusFilter === 'all' &&
                        unlockedFiltered.length > 0 &&
                        lockedFiltered.length > 0 && (
                            <div className="hf-ach-divider" aria-hidden="true">
                                <div className="hf-ach-divider-line" />
                                <span className="hf-ach-divider-lbl">Still Locked</span>
                                <div className="hf-ach-divider-line" />
                            </div>
                        )}

                    {(statusFilter === 'all' || statusFilter === 'locked') &&
                        lockedFiltered.length > 0 && (
                            <div>
                                <div className="hf-ach-section-head">
                                    <div className="hf-ach-section-title-row">
                                        <span
                                            className="hf-ach-section-icon hf-ach-section-icon--locked"
                                            aria-hidden="true"
                                        >
                                            <Lock className="w-4 h-4" />
                                        </span>
                                        <h2 className="hf-ach-section-title">Still Locked</h2>
                                    </div>
                                    <Badge variant="neutral">{lockedFiltered.length}</Badge>
                                </div>

                                <div id="ach-locked-grid" className="hf-ach-grid">
                                    {lockedFiltered.map((ach, idx) => (
                                        <AchievementCard
                                            key={ach.id}
                                            achievement={ach}
                                            unlocked={false}
                                            index={idx}
                                            onSelect={onSelectAchievement}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                </div>
            )}
        </section>
    );
};
