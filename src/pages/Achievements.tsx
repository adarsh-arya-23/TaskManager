import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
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
    color: string;          // Tailwind gradient classes (from-X to-Y)
    glowColor: string;      // box-shadow colour
    xp: number;
    rarity: Rarity;
    category: string;
    progress?: number;      // 0-100 when partially complete
}

/* ─────────────────────────────────────────────────────────────
   Achievement catalogue
───────────────────────────────────────────────────────────────*/
const ALL_ACHIEVEMENTS: AchievementDef[] = [
    {
        id: 'first-step',
        name: 'First Step',
        description: 'Completed your very first habit log.',
        icon: '🌱',
        requirement: 'Log 1 habit completion',
        color: 'from-emerald-400 to-green-500',
        glowColor: 'rgba(52,211,153,0.4)',
        xp: 10,
        rarity: 'common',
        category: 'Getting Started',
    },
    {
        id: 'perfect-week',
        name: 'Perfect Week',
        description: 'Completed habits every day for 7 days.',
        icon: '⭐',
        requirement: 'Complete 7 days total',
        color: 'from-yellow-400 to-orange-500',
        glowColor: 'rgba(251,191,36,0.4)',
        xp: 50,
        rarity: 'common',
        category: 'Consistency',
    },
    {
        id: '7-day-streak',
        name: '7-Day Warrior',
        description: 'Maintained a 7-day streak — momentum is building!',
        icon: '🔥',
        requirement: 'Maintain a 7-day streak',
        color: 'from-orange-400 to-red-500',
        glowColor: 'rgba(249,115,22,0.4)',
        xp: 100,
        rarity: 'rare',
        category: 'Streaks',
    },
    {
        id: 'comeback-hero',
        name: 'Comeback Hero',
        description: 'Returned strong after missing 3+ days.',
        icon: '💪',
        requirement: '3+ day streak after missing 3+ days',
        color: 'from-green-400 to-emerald-500',
        glowColor: 'rgba(52,211,153,0.4)',
        xp: 75,
        rarity: 'rare',
        category: 'Resilience',
    },
    {
        id: '30-day-streak',
        name: 'Monthly Master',
        description: '30 consecutive days — you are unstoppable.',
        icon: '🏆',
        requirement: 'Maintain a 30-day streak',
        color: 'from-purple-400 to-pink-500',
        glowColor: 'rgba(168,85,247,0.4)',
        xp: 300,
        rarity: 'epic',
        category: 'Streaks',
        progress: 35,
    },
    {
        id: 'habit-builder',
        name: 'Habit Builder',
        description: 'Created 5 different habits to track.',
        icon: '🎯',
        requirement: 'Create 5 habits',
        color: 'from-indigo-400 to-purple-500',
        glowColor: 'rgba(99,102,241,0.4)',
        xp: 80,
        rarity: 'common',
        category: 'Exploration',
    },
    {
        id: '100-day-streak',
        name: 'Century Champion',
        description: '100 days of unwavering consistency.',
        icon: '💯',
        requirement: 'Maintain a 100-day streak',
        color: 'from-blue-400 to-cyan-500',
        glowColor: 'rgba(59,130,246,0.4)',
        xp: 1000,
        rarity: 'legendary',
        category: 'Streaks',
        progress: 12,
    },
    {
        id: 'habit-master',
        name: 'Habit Master',
        description: 'Running 10 different habits simultaneously.',
        icon: '🧠',
        requirement: 'Create 10 habits',
        color: 'from-rose-400 to-pink-500',
        glowColor: 'rgba(244,63,94,0.4)',
        xp: 200,
        rarity: 'epic',
        category: 'Exploration',
        progress: 60,
    },
    {
        id: 'xp-grinder',
        name: 'XP Grinder',
        description: 'Accumulated over 500 total XP.',
        icon: '⚡',
        requirement: 'Earn 500 XP total',
        color: 'from-amber-400 to-yellow-500',
        glowColor: 'rgba(245,158,11,0.4)',
        xp: 150,
        rarity: 'rare',
        category: 'XP',
        progress: 70,
    },
    {
        id: 'perfectionist',
        name: 'Perfectionist',
        description: '100% completion rate over 30 days.',
        icon: '🎖️',
        requirement: '100% completion for 30 consecutive days',
        color: 'from-cyan-400 to-teal-500',
        glowColor: 'rgba(6,182,212,0.4)',
        xp: 500,
        rarity: 'legendary',
        category: 'Consistency',
        progress: 0,
    },
    {
        id: 'early-bird',
        name: 'Early Bird',
        description: 'Completed 10 habits before 8 AM.',
        icon: '🌅',
        requirement: 'Complete 10 habits before 8 AM',
        color: 'from-orange-300 to-yellow-400',
        glowColor: 'rgba(253,186,116,0.45)',
        xp: 60,
        rarity: 'common',
        category: 'Lifestyle',
    },
    {
        id: 'night-owl',
        name: 'Night Owl',
        description: 'Completed 10 habits after 10 PM.',
        icon: '🦉',
        requirement: 'Complete 10 habits after 10 PM',
        color: 'from-violet-500 to-indigo-600',
        glowColor: 'rgba(139,92,246,0.4)',
        xp: 60,
        rarity: 'common',
        category: 'Lifestyle',
    },
];

/* ─────────────────────────────────────────────────────────────
   Rarity config
───────────────────────────────────────────────────────────────*/
const RARITY_CONFIG: Record<Rarity, {
    label: string;
    textClass: string;
    bgClass: string;
    borderClass: string;
    icon: React.ReactNode;
}> = {
    common: {
        label: 'Common',
        textClass: 'text-gray-500',
        bgClass: 'bg-gray-100',
        borderClass: 'border-gray-200',
        icon: <Shield className="w-2.5 h-2.5" />,
    },
    rare: {
        label: 'Rare',
        textClass: 'text-blue-600',
        bgClass: 'bg-blue-50',
        borderClass: 'border-blue-200',
        icon: <Star className="w-2.5 h-2.5" />,
    },
    epic: {
        label: 'Epic',
        textClass: 'text-purple-600',
        bgClass: 'bg-purple-50',
        borderClass: 'border-purple-200',
        icon: <Zap className="w-2.5 h-2.5" />,
    },
    legendary: {
        label: 'Legendary',
        textClass: 'text-amber-600',
        bgClass: 'bg-amber-50',
        borderClass: 'border-amber-200',
        icon: <Crown className="w-2.5 h-2.5" />,
    },
};

/* ─────────────────────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────────────────────────*/

/** Rarity pill badge */
function RarityBadge({ rarity }: { rarity: Rarity }) {
    const cfg = RARITY_CONFIG[rarity];
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${cfg.bgClass} ${cfg.textClass} ${cfg.borderClass}`}>
            {cfg.icon}
            {cfg.label}
        </span>
    );
}

/** Circular SVG progress ring */
function ProgressRing({ pct, size = 88, stroke = 7, color = '#10b981' }: {
    pct: number; size?: number; stroke?: number; color?: string;
}) {
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100) * circ;
    return (
        <svg width={size} height={size} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
            <circle
                cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={color} strokeWidth={stroke}
                strokeDasharray={circ} strokeDashoffset={offset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)' }}
            />
        </svg>
    );
}

/** Unlocked achievement card */
function UnlockedCard({ ach, earnedAt }: { ach: AchievementDef; earnedAt?: string }) {
    const isLegendary = ach.rarity === 'legendary';
    const isEpic = ach.rarity === 'epic';


    return (
        <div
            className="group relative bg-white rounded-2xl border border-gray-200 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            style={{
                boxShadow: `0 2px 8px ${ach.glowColor}`,
            }}
            onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = `0 8px 32px ${ach.glowColor}`;
            }}
            onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = `0 2px 8px ${ach.glowColor}`;
            }}
        >
            {/* Gradient header strip */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${ach.color}`} />

            {/* Legendary shimmer overlay */}
            {isLegendary && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                    <div className="absolute -inset-full top-0 h-full w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 animate-shimmer-slow" />
                </div>
            )}

            <div className="p-5">
                {/* Top row: icon + rarity + XP */}
                <div className="flex items-start justify-between mb-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${ach.color} flex items-center justify-center shadow-sm text-xl`}>
                        {ach.icon}
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                        <RarityBadge rarity={ach.rarity} />
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                            <Sparkles className="w-2.5 h-2.5" />
                            +{ach.xp} XP
                        </span>
                    </div>
                </div>

                {/* Title + description */}
                <h3 className={`text-sm font-bold text-gray-900 mb-1 ${isLegendary || isEpic ? 'bg-gradient-to-r ' + ach.color + ' bg-clip-text text-transparent' : ''}`}>
                    {ach.name}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed mb-3">{ach.description}</p>

                {/* Footer: earned date + check */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-[11px] text-gray-400 font-medium">
                        {earnedAt ? `Earned ${new Date(earnedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : 'Earned recently'}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
            </div>
        </div>
    );
}

/** Locked achievement card */
function LockedCard({ ach }: { ach: AchievementDef }) {
    const hasProgress = typeof ach.progress === 'number' && ach.progress > 0;

    return (
        <div className="group relative bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden transition-all duration-300 hover:border-gray-300 hover:bg-white hover:shadow-md">
            {/* Muted gradient strip */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${ach.color} opacity-30`} />

            <div className="p-5">
                {/* Top row */}
                <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center text-xl grayscale opacity-50">
                        {ach.icon}
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                        <RarityBadge rarity={ach.rarity} />
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400 bg-gray-100 border border-gray-200 rounded-full px-2 py-0.5">
                            <Sparkles className="w-2.5 h-2.5" />
                            +{ach.xp} XP
                        </span>
                    </div>
                </div>

                {/* Title + description */}
                <h3 className="text-sm font-bold text-gray-400 mb-1">{ach.name}</h3>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">{ach.description}</p>

                {/* Requirement */}
                <div className="flex items-start gap-2 p-2.5 bg-gray-100 rounded-xl border border-gray-200 mb-3">
                    <Lock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-gray-500 font-medium leading-relaxed">{ach.requirement}</p>
                </div>

                {/* Progress bar (if partial) */}
                {hasProgress && (
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Progress</span>
                            <span className="text-[11px] font-bold text-gray-500">{ach.progress}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full bg-gradient-to-r ${ach.color} opacity-60 transition-all duration-700`}
                                style={{ width: `${ach.progress}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

/** Top stat pill */
function StatPill({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent: string }) {
    return (
        <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white border border-gray-200 shadow-sm`}>
            <div className={`w-7 h-7 rounded-lg ${accent} flex items-center justify-center flex-shrink-0`}>
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide leading-none">{label}</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{value}</p>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────*/
export default function Achievements() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const earnedBadgeIds = user?.badges?.map(b => b.id) ?? [];

    const { unlocked, locked, xpFromAchievements, completionPct, nextToUnlock } = useMemo(() => {
        const unlocked = ALL_ACHIEVEMENTS.filter(a => earnedBadgeIds.includes(a.id));
        const locked = ALL_ACHIEVEMENTS.filter(a => !earnedBadgeIds.includes(a.id));
        const xpFromAchievements = unlocked.reduce((s, a) => s + a.xp, 0);
        const completionPct = Math.round((unlocked.length / ALL_ACHIEVEMENTS.length) * 100);

        // Next achievement to unlock: highest progress among locked, or first locked
        const withProgress = locked.filter(a => typeof a.progress === 'number' && a.progress > 0);
        const nextToUnlock = withProgress.length > 0
            ? withProgress.sort((a, b) => (b.progress ?? 0) - (a.progress ?? 0))[0]
            : locked[0] ?? null;

        return { unlocked, locked, xpFromAchievements, completionPct, nextToUnlock };
    }, [earnedBadgeIds]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
            {/* ── Navigation Bar ── */}
            <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-200/60 shadow-sm">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-xl transition-all duration-150"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Dashboard
                    </button>
                    <span className="text-sm font-semibold text-gray-400 hidden sm:block">
                        {user?.username}'s Achievements
                    </span>
                    <ThemeToggle />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">

                {/* ── Page Header ── */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                    <div>
                        <div className="flex items-center gap-3 mb-1.5">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-sm">
                                <Trophy className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900">Achievements</h1>
                        </div>
                        <p className="text-sm text-gray-500 ml-0.5">Track your milestones and celebrate consistency</p>
                    </div>

                    {/* Quick stats row */}
                    <div className="flex flex-wrap gap-2">
                        <StatPill
                            icon={<Award className="w-3.5 h-3.5 text-emerald-600" />}
                            label="Unlocked"
                            value={`${unlocked.length} / ${ALL_ACHIEVEMENTS.length}`}
                            accent="bg-emerald-50"
                        />
                        <StatPill
                            icon={<Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                            label="Achievement XP"
                            value={`${xpFromAchievements} XP`}
                            accent="bg-amber-50"
                        />
                        <StatPill
                            icon={<TrendingUp className="w-3.5 h-3.5 text-indigo-500" />}
                            label="Complete"
                            value={`${completionPct}%`}
                            accent="bg-indigo-50"
                        />
                    </div>
                </div>

                {/* ── Progress Overview Card ── */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 flex flex-col sm:flex-row items-center gap-6">

                        {/* Circular ring */}
                        <div className="relative flex-shrink-0">
                            <ProgressRing pct={completionPct} size={96} stroke={8} color="#10b981" />
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-lg font-bold text-gray-900">{completionPct}%</span>
                                <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wide">Done</span>
                            </div>
                        </div>

                        {/* Divider (vertical on desktop) */}
                        <div className="hidden sm:block w-px h-16 bg-gray-100" />

                        {/* Stats */}
                        <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-4">
                            <div>
                                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">Unlocked</p>
                                <p className="text-2xl font-bold text-gray-900">{unlocked.length}</p>
                                <p className="text-xs text-gray-400">of {ALL_ACHIEVEMENTS.length} total</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">XP Earned</p>
                                <p className="text-2xl font-bold text-amber-600">{xpFromAchievements}</p>
                                <p className="text-xs text-gray-400">from achievements</p>
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">Up Next</p>
                                {nextToUnlock ? (
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="text-lg">{nextToUnlock.icon}</div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800">{nextToUnlock.name}</p>
                                            <p className="text-[11px] text-gray-400">{nextToUnlock.requirement}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm font-bold text-emerald-600">🎉 All unlocked!</p>
                                )}
                            </div>
                        </div>

                        {/* Progress bar (full width on mobile) */}
                        <div className="w-full sm:hidden">
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-700"
                                    style={{ width: `${completionPct}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Full-width progress bar (desktop) */}
                    <div className="hidden sm:block px-6 pb-5">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">Overall Progress</span>
                            <span className="text-[11px] font-semibold text-gray-500">{unlocked.length} / {ALL_ACHIEVEMENTS.length}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-700"
                                style={{ width: `${completionPct}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Unlocked Section ── */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                            <Award className="w-4 h-4 text-emerald-600" />
                        </div>
                        <h2 className="text-base font-bold text-gray-900">Unlocked</h2>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                            {unlocked.length}
                        </span>
                    </div>

                    {unlocked.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {unlocked.map(ach => (
                                <UnlockedCard
                                    key={ach.id}
                                    ach={ach}
                                    earnedAt={user?.badges?.find(b => b.id === ach.id)?.earnedAt}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-14 bg-white rounded-2xl border border-gray-200 border-dashed text-center">
                            <div className="text-5xl mb-4">🏆</div>
                            <p className="text-sm font-bold text-gray-700 mb-1">No achievements yet</p>
                            <p className="text-xs text-gray-400 max-w-xs">Start completing your habits consistently and you'll earn your first badge soon!</p>
                        </div>
                    )}
                </div>

                {/* ── Section Divider ── */}
                <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Locked Achievements</span>
                    <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* ── Locked Section ── */}
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-gray-400" />
                        </div>
                        <h2 className="text-base font-bold text-gray-600">Still Locked</h2>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-500 border border-gray-200">
                            {locked.length}
                        </span>
                    </div>

                    {locked.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {locked.map(ach => (
                                <LockedCard key={ach.id} ach={ach} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 bg-white rounded-2xl border border-gray-200 text-center">
                            <div className="text-4xl mb-3">🎉</div>
                            <p className="text-sm font-bold text-gray-800">All achievements unlocked!</p>
                            <p className="text-xs text-gray-400 mt-1">You're a legend. Truly.</p>
                        </div>
                    )}
                </div>

                {/* ── Motivational Footer ── */}
                <div className="relative bg-gradient-to-r from-emerald-600 to-green-500 rounded-2xl p-6 sm:p-8 overflow-hidden text-white">
                    {/* Decorative circles */}
                    <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full bg-white/10" />
                    <div className="absolute -bottom-10 -left-4 w-28 h-28 rounded-full bg-white/5" />
                    <div className="relative flex items-center gap-5">
                        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                            <Flame className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-base font-bold mb-0.5">Keep the momentum going!</p>
                            <p className="text-sm text-white/80">
                                Every habit you complete builds towards your next achievement. Stay consistent — greatness is cumulative.
                            </p>
                        </div>
                        <div className="hidden sm:flex items-center gap-1.5 ml-auto pl-6 flex-shrink-0">
                            <Target className="w-5 h-5 text-white/60" />
                            <span className="text-sm font-bold">{locked.length} to go</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
