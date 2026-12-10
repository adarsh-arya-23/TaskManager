import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Flame, Target } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import '../styles/achievements.css';
import AppShell from '../components/layout/AppShell';
import { Badge } from '../components/ui';
import {
    ALL_ACHIEVEMENTS,
    AchievementDef,
    RARITY_ORDER,
} from '../components/achievements/achievementData';
import { AchievementHero } from '../components/achievements/AchievementHero';
import { AchievementProgress } from '../components/achievements/AchievementProgress';
import {
    AchievementGallery,
    StatusFilter,
    TierFilter,
} from '../components/achievements/AchievementGallery';
import { BadgeDetailModal } from '../components/achievements/BadgeDetailModal';

export default function Achievements() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [tierFilter, setTierFilter] = useState<TierFilter>('all');
    const [selectedAchievement, setSelectedAchievement] = useState<AchievementDef | null>(null);

    const earnedMap = useMemo(() => {
        const map = new Map<string, string | undefined>();
        for (const badge of user?.badges ?? []) {
            map.set(badge.id, badge.earnedAt);
        }
        return map;
    }, [user?.badges]);

    const {
        unlocked,
        locked,
        xpFromAchievements,
        completionPct,
        nextToUnlock,
        tierBreakdown,
    } = useMemo(() => {
        const unlockedList = ALL_ACHIEVEMENTS.filter((a) => earnedMap.has(a.id));
        const lockedList = ALL_ACHIEVEMENTS.filter((a) => !earnedMap.has(a.id));
        const xp = unlockedList.reduce((sum, a) => sum + a.xp, 0);
        const pct = Math.round((unlockedList.length / ALL_ACHIEVEMENTS.length) * 100);
        const tiers = RARITY_ORDER.map((tier) => ({
            rarity: tier.rarity,
            label: tier.label,
            earned: unlockedList.filter((a) => a.rarity === tier.rarity).length,
            total: ALL_ACHIEVEMENTS.filter((a) => a.rarity === tier.rarity).length,
        }));

        return {
            unlocked: unlockedList,
            locked: lockedList,
            xpFromAchievements: xp,
            completionPct: pct,
            nextToUnlock: lockedList[0] ?? null,
            tierBreakdown: tiers,
        };
    }, [earnedMap]);

    return (
        <AppShell pageLabel="Achievements">
            <MotionConfig reducedMotion="user">
                <main className="hf-ach-page" id="main-content">
                    <AchievementHero
                        username={user?.username}
                        unlockedCount={unlocked.length}
                        totalCount={ALL_ACHIEVEMENTS.length}
                        xpFromAchievements={xpFromAchievements}
                        completionPct={completionPct}
                    />

                    <AchievementProgress
                        unlockedCount={unlocked.length}
                        totalCount={ALL_ACHIEVEMENTS.length}
                        completionPct={completionPct}
                        tierBreakdown={tierBreakdown}
                        nextToUnlock={nextToUnlock}
                        onInspectAchievement={setSelectedAchievement}
                    />

                    <AchievementGallery
                        allAchievements={ALL_ACHIEVEMENTS}
                        earnedMap={earnedMap}
                        statusFilter={statusFilter}
                        tierFilter={tierFilter}
                        onStatusChange={setStatusFilter}
                        onTierChange={setTierFilter}
                        onSelectAchievement={setSelectedAchievement}
                        onReturnDashboard={() => navigate('/dashboard')}
                    />

                    <footer id="ach-footer" className="hf-ach-footer-card">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="hf-ach-counter-icon" aria-hidden="true">
                                <Flame className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                                <p
                                    className="text-sm font-semibold"
                                    style={{ color: 'var(--hf-text-primary)' }}
                                >
                                    Keep the momentum going
                                </p>
                                <p
                                    className="text-xs leading-relaxed"
                                    style={{ color: 'var(--hf-text-muted)' }}
                                >
                                    Every daily check-in builds toward your next milestone — consistency is cumulative.
                                </p>
                            </div>
                        </div>

                        <Badge
                            variant={locked.length === 0 ? 'success' : 'accent'}
                            icon={<Target className="w-3.5 h-3.5" aria-hidden="true" />}
                        >
                            {locked.length === 0 ? 'All unlocked' : `${locked.length} to go`}
                        </Badge>
                    </footer>
                </main>

                <BadgeDetailModal
                    achievement={selectedAchievement}
                    unlocked={selectedAchievement ? earnedMap.has(selectedAchievement.id) : false}
                    earnedAt={
                        selectedAchievement ? earnedMap.get(selectedAchievement.id) : undefined
                    }
                    onClose={() => setSelectedAchievement(null)}
                />
            </MotionConfig>
        </AppShell>
    );
}
