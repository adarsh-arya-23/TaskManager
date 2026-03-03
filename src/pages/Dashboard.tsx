import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { Habit } from '../types';
import {
    Flame, Trophy, Target, LogOut, Plus, Dumbbell, Book, Code, Apple,
    Droplet, Moon, Heart, Zap, Shield, Trash2, Activity, Bike, Footprints,
    Salad, Pill, Stethoscope, Weight, Smile, Brain, GraduationCap, BookOpen,
    Lightbulb, Languages, Calculator, Microscope, Pencil, FileText, Briefcase,
    Coffee, Laptop, CheckSquare, Calendar, TrendingUp, BarChart, Rocket,
    Music, Camera, Palette, Gamepad2, Plane, ShoppingBag, Gift, Star,
    Sun, Cloud, Leaf, Flower2, Trees, Mountain, Waves, Wind, Brush, Film,
    Mic, Radio, Scissors, Pen, Image, Video, Sparkle, CloudRain, Eye, Ear,
    Hand, Users, MessageCircle, Phone, Utensils, CupSoda, Pizza, Soup,
    Cookie, Carrot, Award, Medal, Flag, Bell, Timer, Hourglass, CircleDot,
    ChevronRight, Sparkles
} from 'lucide-react';
import CreateHabitModal from '../components/CreateHabitModal';
import ThemeToggle from '../components/ThemeToggle';

/* ─── Icon registry ─────────────────────────────────────── */
const iconMap: Record<string, any> = {
    dumbbell: Dumbbell, book: Book, code: Code, apple: Apple, droplet: Droplet,
    moon: Moon, heart: Heart, zap: Zap, activity: Activity, bike: Bike,
    footprints: Footprints, flame: Flame, salad: Salad, pill: Pill,
    stethoscope: Stethoscope, weight: Weight, smile: Smile, brain: Brain,
    bookopen: BookOpen, graduationcap: GraduationCap, lightbulb: Lightbulb,
    languages: Languages, calculator: Calculator, microscope: Microscope,
    pencil: Pencil, filetext: FileText, briefcase: Briefcase, coffee: Coffee,
    laptop: Laptop, checksquare: CheckSquare, calendar: Calendar,
    trendingup: TrendingUp, barchart: BarChart, rocket: Rocket, target: Target,
    utensils: Utensils, cupsoda: CupSoda, pizza: Pizza, soup: Soup,
    cookie: Cookie, carrot: Carrot, music: Music, camera: Camera,
    palette: Palette, gamepad2: Gamepad2, plane: Plane, shoppingbag: ShoppingBag,
    gift: Gift, star: Star, sun: Sun, cloud: Cloud, leaf: Leaf, flower2: Flower2,
    trees: Trees, mountain: Mountain, waves: Waves, wind: Wind, brush: Brush,
    film: Film, mic: Mic, radio: Radio, scissors: Scissors, pen: Pen,
    image: Image, video: Video, sparkle: Sparkle, cloudrain: CloudRain,
    eye: Eye, ear: Ear, hand: Hand, users: Users, messagecircle: MessageCircle,
    phone: Phone, trophy: Trophy, award: Award, medal: Medal, flag: Flag,
    bell: Bell, timer: Timer, hourglass: Hourglass, circledot: CircleDot,
};

/* ─── XP to next level helper ─────────────────────────── */
const xpForLevel = (lvl: number) => lvl * 100;
const xpProgress = (totalXP: number, level: number) => {
    const base = (level - 1) * 100;
    const needed = xpForLevel(level);
    return Math.min(100, Math.round(((totalXP - base) / needed) * 100));
};

/* ─── Sub-components ─────────────────────────────────── */

/** Individual habit card */
function HabitCard({
    habit,
    onNavigate,
    onDelete,
}: {
    habit: Habit;
    onNavigate: () => void;
    onDelete: (e: React.MouseEvent) => void;
}) {
    const Icon = iconMap[habit.icon] || Target;
    return (
        <div
            onClick={onNavigate}
            className="db-habit-card group cursor-pointer"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onNavigate()}
            aria-label={`Open ${habit.name} habit`}
        >
            {/* Top row: icon + badges */}
            <div className="flex items-start justify-between mb-4">
                <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: habit.color }}
                    aria-hidden="true"
                >
                    <Icon className="w-5 h-5 text-white" strokeWidth={1.75} />
                </div>

                <div className="flex items-center gap-1.5">
                    {habit.currentStreak > 0 && (
                        <span className="db-streak-badge">
                            <Flame className="w-3 h-3" aria-hidden="true" />
                            {habit.currentStreak}
                        </span>
                    )}
                    <button
                        onClick={onDelete}
                        className="db-delete-btn opacity-0 group-hover:opacity-100"
                        title="Delete habit"
                        aria-label={`Delete ${habit.name}`}
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <h3 className="db-habit-name">{habit.name}</h3>
            <p className="db-habit-desc">{habit.description}</p>

            {/* Footer stats */}
            <div className="db-habit-footer">
                <div>
                    <p className="db-stat-label">Best streak</p>
                    <p className="db-stat-value">{habit.longestStreak}d</p>
                </div>
                <div className="text-right">
                    <p className="db-stat-label">Total</p>
                    <p className="db-stat-value">{habit.totalCompletions}</p>
                </div>
            </div>
        </div>
    );
}

/** Dashed "Add habit" card */
function AddHabitCard({ onClick }: { onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="db-add-card group"
            aria-label="Create a new habit"
        >
            <div className="db-add-icon-wrap group-hover:scale-110 transition-transform duration-150">
                <Plus className="w-5 h-5" style={{ color: 'var(--db-primary)' }} strokeWidth={2} />
            </div>
            <span className="db-add-label">Add Habit</span>
        </button>
    );
}

/** Achievement badge pill */
function BadgePill({ badge }: { badge: { icon: string; name: string } }) {
    return (
        <div className="db-badge-pill">
            <span className="text-lg leading-none" role="img" aria-label={badge.name}>{badge.icon}</span>
            <span className="db-badge-name">{badge.name}</span>
        </div>
    );
}

/* ─── Page ───────────────────────────────────────────── */
export default function Dashboard() {
    const { user, logout, updateUser } = useAuth();
    const navigate = useNavigate();
    const [habits, setHabits] = useState<Habit[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => { fetchHabits(); }, []);

    const fetchHabits = async () => {
        try {
            const res = await api.get<Habit[]>('/habits');
            setHabits(res.data);
        } catch (e) {
            console.error('Failed to fetch habits:', e);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => { logout(); navigate('/login'); };

    const handleDeleteHabit = async (e: React.MouseEvent, id: string, name: string) => {
        e.stopPropagation();
        if (!window.confirm(`Delete "${name}"? All progress will be lost.`)) return;
        try {
            const res = await api.delete(`/habits/${id}`);
            setHabits(h => h.filter(x => x._id !== id));
            if (res.data.updatedUser && user) {
                updateUser({ ...user, totalXP: res.data.updatedUser.totalXP, level: res.data.updatedUser.level, badges: res.data.updatedUser.badges });
            }
        } catch {
            alert('Failed to delete habit. Please try again.');
        }
    };

    const totalStreak = habits.reduce((s, h) => s + h.currentStreak, 0);
    const totalCompletions = habits.reduce((s, h) => s + h.totalCompletions, 0);
    const lvl = user?.level ?? 1;
    const xpPct = xpProgress(user?.totalXP ?? 0, lvl);

    return (
        <div className="db-root">

            {/* ══════════════════════════════════════════
                LEFT SIDEBAR — Profile panel
            ══════════════════════════════════════════ */}
            <aside className="db-sidebar" aria-label="Profile summary">

                {/* Avatar + name */}
                <div className="db-profile-hero">
                    {/* Decorative blobs */}
                    <div className="db-blob db-blob-a" aria-hidden="true" />
                    <div className="db-blob db-blob-b" aria-hidden="true" />

                    {/* Avatar */}
                    <div className="db-avatar" aria-hidden="true">
                        <span className="db-avatar-initials">
                            {user?.username?.charAt(0).toUpperCase() ?? 'U'}
                        </span>
                    </div>

                    <h2 className="db-profile-name">{user?.username}</h2>
                    <p className="db-profile-sub">Habit builder · Level {lvl}</p>
                </div>

                {/* ── Stat cards ── */}
                <div className="db-stat-grid">
                    {/* Total streak */}
                    <div className="db-mini-stat">
                        <div className="db-mini-stat-icon" style={{ background: 'rgba(251,146,60,0.12)' }}>
                            <Flame className="w-4 h-4" style={{ color: '#f97316' }} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div>
                            <p className="db-mini-stat-value">{totalStreak}</p>
                            <p className="db-mini-stat-label">Total Streak</p>
                        </div>
                    </div>

                    {/* Completions */}
                    <div className="db-mini-stat">
                        <div className="db-mini-stat-icon" style={{ background: 'rgba(22,163,74,0.10)' }}>
                            <Target className="w-4 h-4" style={{ color: 'var(--db-primary)' }} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div>
                            <p className="db-mini-stat-value">{totalCompletions}</p>
                            <p className="db-mini-stat-label">Completions</p>
                        </div>
                    </div>
                </div>

                {/* ── Level progress ── */}
                <div className="db-level-card">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Trophy className="w-4 h-4" style={{ color: '#d97706' }} strokeWidth={1.75} aria-hidden="true" />
                            <span className="db-level-label">Level {lvl}</span>
                        </div>
                        <span className="db-xp-badge">{user?.totalXP ?? 0} XP</span>
                    </div>
                    <div className="db-progress-track" role="progressbar" aria-valuenow={xpPct} aria-valuemin={0} aria-valuemax={100} aria-label={`Level progress ${xpPct}%`}>
                        <div className="db-progress-fill" style={{ width: `${xpPct}%` }} />
                    </div>
                    <p className="db-progress-caption">{xpPct}% to Level {lvl + 1}</p>
                </div>

                {/* ── Recent badges ── */}
                {user?.badges && user.badges.length > 0 && (
                    <div className="db-badges-section">
                        <div className="flex items-center justify-between mb-3">
                            <span className="db-section-eyebrow">Recent Badges</span>
                            <button
                                onClick={() => navigate('/achievements')}
                                className="db-view-all-link"
                                aria-label="View all achievements"
                            >
                                View all <ChevronRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                        </div>
                        <div className="flex flex-col gap-2">
                            {user.badges.slice(0, 3).map((b, i) => (
                                <BadgePill key={i} badge={b} />
                            ))}
                        </div>
                    </div>
                )}

                {/* ── Bottom nav ── */}
                <div className="db-sidebar-nav">
                    {user?.role === 'admin' && (
                        <button onClick={() => navigate('/admin')} className="db-nav-btn db-nav-btn-danger">
                            <Shield className="w-4 h-4" aria-hidden="true" />
                            Admin Panel
                        </button>
                    )}
                    <button onClick={() => navigate('/achievements')} className="db-nav-btn">
                        <Trophy className="w-4 h-4" aria-hidden="true" />
                        Achievements
                    </button>
                    <button onClick={handleLogout} className="db-nav-btn">
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* ══════════════════════════════════════════
                MAIN CONTENT
            ══════════════════════════════════════════ */}
            <main className="db-main" id="main-content">

                {/* ── Top bar ── */}
                <header className="db-topbar">
                    <div>
                        <h1 className="db-topbar-title">
                            Good {getGreeting()},{' '}
                            <span style={{ color: 'var(--db-primary)' }}>{user?.username}</span>!
                        </h1>
                        <p className="db-topbar-sub">Track your habits, build consistency.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="db-cta-btn"
                            aria-label="Create new habit"
                        >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            New Habit
                        </button>
                    </div>
                </header>

                {/* ── Stats strip ── */}
                <div className="db-stats-strip" role="list" aria-label="Summary statistics">
                    <div className="db-stat-strip-card" role="listitem">
                        <div className="db-strip-icon" style={{ background: 'rgba(251,146,60,0.1)' }}>
                            <Flame className="w-4 h-4" style={{ color: '#f97316' }} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div>
                            <p className="db-strip-value">{totalStreak}</p>
                            <p className="db-strip-label">Active Streaks</p>
                        </div>
                    </div>
                    <div className="db-stat-strip-card" role="listitem">
                        <div className="db-strip-icon" style={{ background: 'rgba(22,163,74,0.1)' }}>
                            <Target className="w-4 h-4" style={{ color: 'var(--db-primary)' }} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div>
                            <p className="db-strip-value">{totalCompletions}</p>
                            <p className="db-strip-label">Completions</p>
                        </div>
                    </div>
                    <div className="db-stat-strip-card" role="listitem">
                        <div className="db-strip-icon" style={{ background: 'rgba(245,158,11,0.1)' }}>
                            <Trophy className="w-4 h-4" style={{ color: '#d97706' }} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div>
                            <p className="db-strip-value">Lv {lvl}</p>
                            <p className="db-strip-label">Current Level</p>
                        </div>
                    </div>
                    <div className="db-stat-strip-card" role="listitem">
                        <div className="db-strip-icon" style={{ background: 'rgba(99,102,241,0.10)' }}>
                            <Sparkles className="w-4 h-4" style={{ color: '#6366f1' }} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div>
                            <p className="db-strip-value">{user?.badges?.length ?? 0}</p>
                            <p className="db-strip-label">Badges</p>
                        </div>
                    </div>
                </div>

                {/* ── Habits section ── */}
                <section aria-labelledby="habits-heading">
                    <div className="db-section-header">
                        <div>
                            <h2 id="habits-heading" className="db-section-title">Habits</h2>
                            <p className="db-section-sub">{habits.length} habit{habits.length !== 1 ? 's' : ''} tracked</p>
                        </div>
                        <button
                            onClick={() => navigate('/achievements')}
                            className="db-view-all-link"
                        >
                            View achievements <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                    </div>

                    {loading ? (
                        <div className="db-loading" aria-busy="true" aria-label="Loading habits">
                            <div className="db-spinner" />
                        </div>
                    ) : habits.length === 0 ? (
                        <div className="db-empty-state">
                            <div className="db-empty-icon-wrap" aria-hidden="true">
                                <Target className="w-8 h-8" style={{ color: 'var(--db-primary)' }} strokeWidth={1.5} />
                            </div>
                            <h3 className="db-empty-title">No habits yet</h3>
                            <p className="db-empty-sub">Create your first habit to start building consistency.</p>
                            <button onClick={() => setShowCreateModal(true)} className="db-cta-btn mt-4">
                                <Plus className="w-4 h-4" aria-hidden="true" />
                                Create First Habit
                            </button>
                        </div>
                    ) : (
                        <div className="db-habits-grid" role="list" aria-label="Your habits">
                            {habits.map(habit => (
                                <div key={habit._id} role="listitem">
                                    <HabitCard
                                        habit={habit}
                                        onNavigate={() => navigate(`/habit/${habit._id}`)}
                                        onDelete={(e) => handleDeleteHabit(e, habit._id, habit.name)}
                                    />
                                </div>
                            ))}
                            <div role="listitem">
                                <AddHabitCard onClick={() => setShowCreateModal(true)} />
                            </div>
                        </div>
                    )}
                </section>

                {/* ── Achievement spotlight ── */}
                {user?.badges && user.badges.length > 0 && (
                    <section className="db-achievement-section" aria-labelledby="achievements-heading">
                        <div className="db-section-header">
                            <div>
                                <h2 id="achievements-heading" className="db-section-title">Achievements</h2>
                                <p className="db-section-sub">{user.badges.length} badge{user.badges.length !== 1 ? 's' : ''} earned</p>
                            </div>
                            <button onClick={() => navigate('/achievements')} className="db-view-all-link">
                                View all <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="db-achievements-row" role="list" aria-label="Recent achievements">
                            {user.badges.slice(0, 6).map((badge, i) => (
                                <div
                                    key={i}
                                    className="db-achievement-card"
                                    role="listitem"
                                    aria-label={badge.name}
                                >
                                    <div className="db-ach-icon" role="img" aria-label={badge.name}>
                                        {badge.icon}
                                    </div>
                                    <h4 className="db-ach-name">{badge.name}</h4>
                                    <p className="db-ach-desc">{badge.description}</p>
                                </div>
                            ))}
                            {user.badges.length > 6 && (
                                <button
                                    onClick={() => navigate('/achievements')}
                                    className="db-achievement-card db-ach-more"
                                    aria-label={`View ${user.badges.length - 6} more achievements`}
                                >
                                    <span className="text-2xl font-bold" style={{ color: 'var(--db-primary)' }}>
                                        +{user.badges.length - 6}
                                    </span>
                                    <span className="db-ach-desc mt-1">more</span>
                                </button>
                            )}
                        </div>
                    </section>
                )}
            </main>

            {/* ── Modal ── */}
            {showCreateModal && (
                <CreateHabitModal
                    onClose={() => setShowCreateModal(false)}
                    onSuccess={() => { setShowCreateModal(false); fetchHabits(); }}
                />
            )}
        </div>
    );
}

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
}
