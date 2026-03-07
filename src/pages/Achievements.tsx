import { useMemo, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import {
    ArrowLeft, Trophy, Lock, Award, Star, Zap,
    Target, Flame, Shield, Crown, Sparkles, CheckCircle2, TrendingUp
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

/* ─────────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────────────*/
type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

interface AchievementDef {
    id: string;
    name: string;
    description: string;
    icon: string;
    requirement: string;
    /** Tailwind gradient classes for the icon background */
    color: string;
    /** CSS hex / rgba used only for the top border accent and glow */
    borderTopColor: string;
    glowColor: string;
    xp: number;
    rarity: Rarity;
    category: string;
    progress?: number;   // 0-100
}

/* ─────────────────────────────────────────────────────────────
   Achievement catalogue
───────────────────────────────────────────────────────────────*/
const ALL_ACHIEVEMENTS: AchievementDef[] = [
    { id: 'first-step', name: 'First Step', description: 'Completed your very first habit log.', icon: '🌱', requirement: 'Log 1 habit completion', color: 'from-emerald-400 to-green-500', borderTopColor: '#34d399', glowColor: 'rgba(52,211,153,0.22)', xp: 10, rarity: 'common', category: 'Getting Started' },
    { id: 'perfect-week', name: 'Perfect Week', description: 'Completed habits every day for 7 days.', icon: '⭐', requirement: 'Complete 7 days total', color: 'from-yellow-400 to-orange-500', borderTopColor: '#fbbf24', glowColor: 'rgba(251,191,36,0.22)', xp: 50, rarity: 'common', category: 'Consistency' },
    { id: '7-day-streak', name: '7-Day Warrior', description: 'Maintained a 7-day streak — momentum is building!', icon: '🔥', requirement: 'Maintain a 7-day streak', color: 'from-orange-400 to-red-500', borderTopColor: '#f97316', glowColor: 'rgba(249,115,22,0.22)', xp: 100, rarity: 'rare', category: 'Streaks' },
    { id: 'comeback-hero', name: 'Comeback Hero', description: 'Returned strong after missing 3+ days.', icon: '💪', requirement: '3+ day streak after missing 3+ days', color: 'from-green-400 to-emerald-500', borderTopColor: '#10b981', glowColor: 'rgba(52,211,153,0.22)', xp: 75, rarity: 'rare', category: 'Resilience' },
    { id: '30-day-streak', name: 'Monthly Master', description: '30 consecutive days — you are unstoppable.', icon: '🏆', requirement: 'Maintain a 30-day streak', color: 'from-purple-400 to-pink-500', borderTopColor: '#a855f7', glowColor: 'rgba(168,85,247,0.22)', xp: 300, rarity: 'epic', category: 'Streaks', progress: 35 },
    { id: 'habit-builder', name: 'Habit Builder', description: 'Created 5 different habits to track.', icon: '🎯', requirement: 'Create 5 habits', color: 'from-indigo-400 to-purple-500', borderTopColor: '#6366f1', glowColor: 'rgba(99,102,241,0.22)', xp: 80, rarity: 'common', category: 'Exploration' },
    { id: '100-day-streak', name: 'Century Champion', description: '100 days of unwavering consistency.', icon: '💯', requirement: 'Maintain a 100-day streak', color: 'from-blue-400 to-cyan-500', borderTopColor: '#3b82f6', glowColor: 'rgba(59,130,246,0.22)', xp: 1000, rarity: 'legendary', category: 'Streaks', progress: 12 },
    { id: 'habit-master', name: 'Habit Master', description: 'Running 10 different habits simultaneously.', icon: '🧠', requirement: 'Create 10 habits', color: 'from-rose-400 to-pink-500', borderTopColor: '#f43f5e', glowColor: 'rgba(244,63,94,0.22)', xp: 200, rarity: 'epic', category: 'Exploration', progress: 60 },
    { id: 'xp-grinder', name: 'XP Grinder', description: 'Accumulated over 500 total XP.', icon: '⚡', requirement: 'Earn 500 XP total', color: 'from-amber-400 to-yellow-500', borderTopColor: '#f59e0b', glowColor: 'rgba(245,158,11,0.22)', xp: 150, rarity: 'rare', category: 'XP', progress: 70 },
    { id: 'perfectionist', name: 'Perfectionist', description: '100% completion rate over 30 days.', icon: '🎖️', requirement: '100% completion for 30 consecutive days', color: 'from-cyan-400 to-teal-500', borderTopColor: '#06b6d4', glowColor: 'rgba(6,182,212,0.22)', xp: 500, rarity: 'legendary', category: 'Consistency', progress: 0 },
    { id: 'early-bird', name: 'Early Bird', description: 'Completed 10 habits before 8 AM.', icon: '🌅', requirement: 'Complete 10 habits before 8 AM', color: 'from-orange-300 to-yellow-400', borderTopColor: '#fdba74', glowColor: 'rgba(253,186,116,0.22)', xp: 60, rarity: 'common', category: 'Lifestyle' },
    { id: 'night-owl', name: 'Night Owl', description: 'Completed 10 habits after 10 PM.', icon: '🦉', requirement: 'Complete 10 habits after 10 PM', color: 'from-violet-500 to-indigo-600', borderTopColor: '#8b5cf6', glowColor: 'rgba(139,92,246,0.22)', xp: 60, rarity: 'common', category: 'Lifestyle' },
];

/* ─────────────────────────────────────────────────────────────
   Rarity pill — uses only CSS variable classes (ach-pill--)
───────────────────────────────────────────────────────────────*/
const RARITY_ICON: Record<Rarity, React.ReactNode> = {
    common: <Shield className="w-2.5 h-2.5" />,
    rare: <Star className="w-2.5 h-2.5" />,
    epic: <Zap className="w-2.5 h-2.5" />,
    legendary: <Crown className="w-2.5 h-2.5" />,
};
const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };

function RarityPill({ rarity }: { rarity: Rarity }) {
    return (
        <span className={`ach-pill ach-pill--${rarity}`}>
            {RARITY_ICON[rarity]}
            {RARITY_LABEL[rarity]}
        </span>
    );
}

/* ─────────────────────────────────────────────────────────────
   SVG Progress Ring
   Track colour uses CSS variable via stroke attribute aliased
   through a class — ring-track colour is theme-aware via :root
───────────────────────────────────────────────────────────────*/
function ProgressRing({ pct, size = 72, stroke = 6 }: { pct: number; size?: number; stroke?: number }) {
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100) * circ;
    return (
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            {/* track */}
            <circle cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke="var(--ach-ring-track)" strokeWidth={stroke} />
            {/* fill */}
            <circle cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke="var(--color-primary)" strokeWidth={stroke}
                strokeDasharray={circ} strokeDashoffset={offset}
                strokeLinecap="round"
                style={{
                    transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)',
                    filter: 'drop-shadow(0 0 4px var(--ach-progress-glow))',
                }}
            />
        </svg>
    );
}

/* ─────────────────────────────────────────────────────────────
   Stat mini-card — topbar
───────────────────────────────────────────────────────────────*/
function StatMiniCard({ icon, label, value, accentColor }: {
    icon: React.ReactNode; label: string; value: string | number; accentColor: string;
}) {
    return (
        <div className="ach-stat-card">
            <div
                className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${accentColor}1a`, color: accentColor }}
            >
                {icon}
            </div>
            <div>
                <p className="ach-stat-label">{label}</p>
                <p className="ach-stat-value">{value}</p>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   Unlocked card
───────────────────────────────────────────────────────────────*/
function UnlockedCard({ ach, earnedAt }: { ach: AchievementDef; earnedAt?: string }) {
    const isLegendaryOrEpic = ach.rarity === 'legendary' || ach.rarity === 'epic';
    return (
        <div
            className="ach-card"
            style={{
                borderTop: `2.5px solid ${ach.borderTopColor}`,
                boxShadow: `0 2px 10px ${ach.glowColor}`,
            }}
            onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = `0 6px 24px ${ach.glowColor}, 0 0 0 1px ${ach.borderTopColor}33`;
            }}
            onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = `0 2px 10px ${ach.glowColor}`;
            }}
        >
            {/* Top row: icon + badges */}
            <div className="ach-card-top">
                <div
                    className={`ach-card-icon bg-gradient-to-br ${ach.color}`}
                    style={{ boxShadow: `0 2px 6px ${ach.glowColor}` }}
                >
                    {ach.icon}
                </div>
                <div className="ach-card-badges">
                    <RarityPill rarity={ach.rarity} />
                    <span className="ach-xp-badge">
                        <Sparkles className="w-2 h-2" />
                        +{ach.xp} XP
                    </span>
                </div>
            </div>

            {/* Name */}
            <p className={`ach-card-name ${isLegendaryOrEpic ? `bg-gradient-to-r ${ach.color} bg-clip-text text-transparent` : 'ach-card-name--unlocked'}`}>
                {ach.name}
            </p>

            {/* Description */}
            <p className="ach-card-desc ach-card-desc--unlocked">{ach.description}</p>

            {/* Footer */}
            <div className="ach-card-footer">
                <span className="ach-card-footer-text">
                    {earnedAt
                        ? `Earned ${new Date(earnedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                        : 'Earned recently'}
                </span>
                <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} />
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   Locked card
───────────────────────────────────────────────────────────────*/
function LockedCard({ ach }: { ach: AchievementDef }) {
    const hasProgress = typeof ach.progress === 'number' && ach.progress > 0;
    return (
        <div className="ach-card ach-card--locked">
            {/* Muted gradient strip */}
            <div className={`h-0.5 w-full bg-gradient-to-r ${ach.color} opacity-20 -mt-3 -mx-3 mb-2`}
                style={{ marginTop: '-0.75rem', marginLeft: '-0.75rem', marginRight: '-0.75rem', width: 'calc(100% + 1.5rem)', display: 'block' }}
            />

            {/* Top row */}
            <div className="ach-card-top" style={{ marginTop: '0.25rem' }}>
                <div className="ach-card-icon ach-card-icon--locked">
                    {ach.icon}
                </div>
                <div className="ach-card-badges">
                    <RarityPill rarity={ach.rarity} />
                    <span className="ach-xp-badge ach-xp-badge--locked">
                        <Sparkles className="w-2 h-2" />
                        +{ach.xp} XP
                    </span>
                </div>
            </div>

            {/* Name + desc */}
            <p className="ach-card-name ach-card-name--locked">{ach.name}</p>
            <p className="ach-card-desc ach-card-desc--locked">{ach.description}</p>

            {/* Requirement lockbox */}
            <div className="ach-lock-box">
                <Lock className="w-2.5 h-2.5 flex-shrink-0 mt-0.5" style={{ color: 'var(--ach-lock-icon-color)' }} />
                <p className="ach-lock-text">{ach.requirement}</p>
            </div>

            {/* Progress */}
            {hasProgress && (
                <div>
                    <div className="flex items-center justify-between">
                        <span className="ach-lock-bar-label">Progress</span>
                        <span className="ach-lock-bar-pct">{ach.progress}%</span>
                    </div>
                    <div className="ach-lock-bar-track">
                        <div
                            className={`ach-lock-bar-fill bg-gradient-to-r ${ach.color}`}
                            style={{ width: `${ach.progress}%` }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────*/
export default function Achievements() {
    const { user } = useAuth();
    const navigate = useNavigate();

    /**
     * Hydration guard: We only render theme-sensitive content
     * after the component mounts so that localStorage preferences
     * (read by ThemeContext) are already applied to <html data-theme>.
     * This prevents any flash of wrong-mode content.
     */
    useTheme(); // ensures we're inside the ThemeProvider
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    const earnedBadgeIds = user?.badges?.map(b => b.id) ?? [];

    const { unlocked, locked, xpFromAchievements, completionPct, nextToUnlock } = useMemo(() => {
        const unlocked = ALL_ACHIEVEMENTS.filter(a => earnedBadgeIds.includes(a.id));
        const locked = ALL_ACHIEVEMENTS.filter(a => !earnedBadgeIds.includes(a.id));
        const xpFromAchievements = unlocked.reduce((s, a) => s + a.xp, 0);
        const completionPct = Math.round((unlocked.length / ALL_ACHIEVEMENTS.length) * 100);
        const withProgress = locked.filter(a => typeof a.progress === 'number' && a.progress > 0);
        const nextToUnlock = withProgress.length > 0
            ? withProgress.sort((a, b) => (b.progress ?? 0) - (a.progress ?? 0))[0]
            : locked[0] ?? null;
        return { unlocked, locked, xpFromAchievements, completionPct, nextToUnlock };
    }, [earnedBadgeIds]);

    /* Pre-mount: render an invisible placeholder to avoid layout shift */
    if (!mounted) return <div className="ach-root" aria-hidden="true" />;

    return (
        <div className="ach-root">

            {/* ══ TOPBAR ══ */}
            <header className="ach-topbar">
                {/* Left: back + title */}
                <div className="flex items-center gap-3">
                    <button
                        id="ach-back-btn"
                        className="ach-back-btn"
                        onClick={() => navigate('/dashboard')}
                        aria-label="Back to Dashboard"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Dashboard
                    </button>

                    <div className="flex items-center gap-2">
                        <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg,#fbbf24,#f97316)' }}
                        >
                            <Trophy className="w-3.5 h-3.5 text-white" />
                        </div>
                        <h1 className="ach-topbar-title">Achievements</h1>
                        <span className="ach-topbar-username hidden sm:block">
                            · {user?.username}
                        </span>
                    </div>
                </div>

                {/* Right: stats + toggle */}
                <div className="flex items-center gap-2">
                    <StatMiniCard
                        icon={<Award className="w-3 h-3" />}
                        label="Unlocked"
                        value={`${unlocked.length}/${ALL_ACHIEVEMENTS.length}`}
                        accentColor="#16a34a"
                    />
                    <StatMiniCard
                        icon={<Sparkles className="w-3 h-3" />}
                        label="Ach. XP"
                        value={`${xpFromAchievements} XP`}
                        accentColor="#f59e0b"
                    />
                    <StatMiniCard
                        icon={<TrendingUp className="w-3 h-3" />}
                        label="Complete"
                        value={`${completionPct}%`}
                        accentColor="#6366f1"
                    />
                    <ThemeToggle />
                </div>
            </header>

            {/* ══ SCROLLABLE BODY ══ */}
            <div className="ach-body">

                {/* ── Progress Overview Card ── */}
                <div className="ach-overview-card" id="ach-overview">
                    <div className="ach-overview-inner">

                        {/* Ring */}
                        <div className="relative flex-shrink-0">
                            <ProgressRing pct={completionPct} />
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-sm font-bold" style={{ color: 'var(--ach-text-heading)' }}>
                                    {completionPct}%
                                </span>
                                <span className="ach-stat-group-sub" style={{ fontSize: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                    Done
                                </span>
                            </div>
                        </div>

                        <div className="ach-overview-divider" />

                        {/* Stats */}
                        <div className="ach-overview-stats">
                            <div>
                                <p className="ach-stat-group-label">Unlocked</p>
                                <p className="ach-stat-group-value">{unlocked.length}</p>
                                <p className="ach-stat-group-sub">of {ALL_ACHIEVEMENTS.length} total</p>
                            </div>
                            <div>
                                <p className="ach-stat-group-label">Achievement XP</p>
                                <p className="ach-stat-group-value" style={{ color: 'var(--ach-xp-text)' }}>
                                    {xpFromAchievements}
                                </p>
                                <p className="ach-stat-group-sub">from badges</p>
                            </div>
                            <div>
                                <p className="ach-stat-group-label">Up Next</p>
                                {nextToUnlock ? (
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="text-base">{nextToUnlock.icon}</span>
                                        <div>
                                            <p className="ach-card-name ach-card-name--unlocked" style={{ marginBottom: 0 }}>
                                                {nextToUnlock.name}
                                            </p>
                                            <p className="ach-stat-group-sub">
                                                {nextToUnlock.progress ? `${nextToUnlock.progress}% done` : nextToUnlock.requirement}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="ach-card-name" style={{ color: 'var(--color-primary)', marginBottom: 0 }}>
                                        🎉 All done!
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Overall progress bar (desktop) */}
                        <div className="hidden sm:block w-36 flex-shrink-0">
                            <div className="flex items-center justify-between mb-1">
                                <span className="ach-stat-group-label">Overall</span>
                                <span className="ach-stat-group-sub">{unlocked.length}/{ALL_ACHIEVEMENTS.length}</span>
                            </div>
                            <div className="ach-bar-track">
                                <div className="ach-bar-fill" style={{ width: `${completionPct}%` }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Unlocked Section ── */}
                <div className="ach-section-header">
                    <div className="ach-section-icon-wrap ach-section-icon-wrap--unlocked">
                        <Award className="w-3 h-3" style={{ color: 'var(--ach-section-unlocked-text)' }} />
                    </div>
                    <h2 className="ach-section-title ach-section-title--unlocked">Unlocked</h2>
                    <span className="ach-section-count ach-section-count--unlocked">{unlocked.length}</span>
                </div>

                {unlocked.length > 0 ? (
                    <div className="ach-grid" id="ach-unlocked-grid">
                        {unlocked.map(ach => (
                            <UnlockedCard
                                key={ach.id}
                                ach={ach}
                                earnedAt={user?.badges?.find(b => b.id === ach.id)?.earnedAt}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="ach-empty">
                        <div className="text-3xl">🏆</div>
                        <p className="ach-empty-title">No achievements yet</p>
                        <p className="ach-empty-sub">Start completing habits consistently to earn your first badge!</p>
                    </div>
                )}

                {/* ── Divider ── */}
                <div className="ach-divider">
                    <div className="ach-divider-line" />
                    <span className="ach-divider-label">Still Locked</span>
                    <div className="ach-divider-line" />
                </div>

                {/* ── Locked Section ── */}
                <div className="ach-section-header">
                    <div className="ach-section-icon-wrap ach-section-icon-wrap--locked">
                        <Lock className="w-3 h-3" style={{ color: 'var(--ach-section-locked-text)' }} />
                    </div>
                    <h2 className="ach-section-title ach-section-title--locked">Still Locked</h2>
                    <span className="ach-section-count ach-section-count--locked">{locked.length}</span>
                </div>

                {locked.length > 0 ? (
                    <div className="ach-grid" id="ach-locked-grid">
                        {locked.map(ach => (
                            <LockedCard key={ach.id} ach={ach} />
                        ))}
                    </div>
                ) : (
                    <div className="ach-empty">
                        <div className="text-3xl">🎉</div>
                        <p className="ach-empty-title">All achievements unlocked!</p>
                        <p className="ach-empty-sub">You're a legend. Truly.</p>
                    </div>
                )}

                {/* ── Motivational Footer ── */}
                <div className="ach-footer-card" id="ach-footer">
                    <div className="ach-footer-icon-wrap">
                        <Flame className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="ach-footer-title">Keep the momentum going!</p>
                        <p className="ach-footer-sub">
                            Every habit you complete builds towards your next achievement. Stay consistent — greatness is cumulative.
                        </p>
                    </div>
                    <div className="ach-footer-badge hidden sm:flex">
                        <Target className="w-3.5 h-3.5" />
                        <span>{locked.length} to go</span>
                    </div>
                </div>

            </div>{/* /ach-body */}
        </div>
    );
}
