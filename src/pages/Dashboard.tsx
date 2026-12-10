import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AlertCircle, Calendar, Plus, RefreshCw, Sprout } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { Habit } from '../types';
import '../styles/dashboard.css';
import AppShell from '../components/layout/AppShell';
import { DashboardStats } from '../components/dashboard/DashboardStats';
import { AddHabitCard, HabitCard } from '../components/dashboard/HabitCard';
import { AchievementSpotlight } from '../components/dashboard/AchievementSpotlight';
import {
    Button,
    ConfirmDialog,
    EmptyState,
    Skeleton,
    ToastItem,
    ToastRegion,
} from '../components/ui';

import { format } from 'date-fns';

const CreateHabitModal = lazy(() => import('../components/CreateHabitModal'));

function getGreeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
}

export default function Dashboard() {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();

    const [habits, setHabits] = useState<Habit[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createModalMounted, setCreateModalMounted] = useState(false);

    const openCreateModal = useCallback(() => {
        setCreateModalMounted(true);
        setShowCreateModal(true);
    }, []);

    const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const pushToast = useCallback(
        (tone: ToastItem['tone'], message: string) => {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            setToasts((prev) => [...prev, { id, tone, message }]);
            window.setTimeout(() => {
                dismissToast(id);
            }, 4200);
        },
        [dismissToast]
    );

    const fetchHabits = useCallback(async () => {
        setLoading(true);
        setLoadError(null);
        try {
            const res = await api.get<Habit[]>('/habits');
            setHabits(res.data);
        } catch (err) {
            console.error('Failed to fetch habits:', err);
            setLoadError('Unable to load your habits right now. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchHabits();
    }, [fetchHabits]);

    const handleConfirmDelete = async () => {
        if (!habitToDelete) return;
        const target = habitToDelete;
        setDeleting(true);
        try {
            const res = await api.delete(`/habits/${target._id}`);
            setHabits((prev) => prev.filter((x) => x._id !== target._id));
            if (res.data.updatedUser && user) {
                updateUser({
                    ...user,
                    totalXP: res.data.updatedUser.totalXP,
                    level: res.data.updatedUser.level,
                    badges: res.data.updatedUser.badges,
                });
            }
            setHabitToDelete(null);
            pushToast('success', `Removed "${target.name}".`);
        } catch (err) {
            console.error('Delete failed:', err);
            setHabitToDelete(null);
            pushToast('danger', 'Failed to delete habit. Please try again.');
        } finally {
            setDeleting(false);
        }
    };

    const totalStreak = habits.reduce((sum, h) => sum + h.currentStreak, 0);
    const totalCompletions = habits.reduce((sum, h) => sum + h.totalCompletions, 0);
    const lvl = user?.level ?? 1;
    const todayLabel = format(new Date(), 'EEEE, MMM d');

    const getContextSummary = (): string => {
        if (loading) {
            return 'Loading your habit workspace...';
        }
        if (loadError) {
            return 'Connection issue interrupted habit loading.';
        }
        if (habits.length === 0) {
            return 'Begin with a single daily anchor to build lasting momentum.';
        }
        return 'Select any routine card to log check-ins and track trends.';
    };

    return (
        <AppShell pageLabel="Dashboard">
            <MotionConfig reducedMotion="user">
                <main className="hf-dash" id="main-content">
                    {/* A. Editorial Welcome / Greeting Header */}
                    <header className="hf-dash-hero">
                        <div>
                            <div className="hf-dash-hero-meta">
                                <span className="hf-dash-date">
                                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                                    {todayLabel}
                                </span>
                            </div>
                            <h1 className="hf-dash-greeting">
                                Good {getGreeting()}, <em>{user?.username || 'there'}</em>.
                            </h1>
                            <p className="hf-dash-context">{getContextSummary()}</p>
                        </div>

                        <div className="hf-dash-hero-actions">
                            <Button
                                id="db-new-habit-btn"
                                variant="primary"
                                size="lg"
                                pill
                                iconLeft={<Plus className="w-4 h-4" aria-hidden="true" />}
                                onClick={openCreateModal}
                            >
                                New Habit
                            </Button>
                        </div>
                    </header>

                    {/* B. Performance Overview */}
                    <DashboardStats
                        loading={loading}
                        totalStreak={totalStreak}
                        totalCompletions={totalCompletions}
                        activeHabitsCount={habits.length}
                        level={lvl}
                        totalXP={user?.totalXP ?? 0}
                        badgeCount={user?.badges?.length ?? 0}
                    />

                    {/* Error state (if fetch failed) */}
                    {!loading && loadError && (
                        <div className="hf-chm-error-banner justify-between flex-wrap" role="alert">
                            <div className="flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                                <span>{loadError}</span>
                            </div>
                            <Button
                                variant="secondary"
                                size="sm"
                                iconLeft={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
                                onClick={fetchHabits}
                            >
                                Retry
                            </Button>
                        </div>
                    )}

                    {/* C. Habit Collection — Primary Focus */}
                    <section aria-labelledby="db-habits-heading">
                        <div className="hf-dash-sec-header">
                            <div>
                                <h2 id="db-habits-heading" className="hf-dash-sec-title">
                                    Your Habits
                                </h2>
                                <p className="hf-dash-sec-sub">
                                    {loading
                                        ? 'Syncing habits'
                                        : `${habits.length} active ${habits.length === 1 ? 'routine' : 'routines'}`}
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <div className="hf-habit-grid" aria-label="Loading habits">
                                {[0, 1, 2].map((idx) => (
                                    <div key={idx} className="hf-habit-card" style={{ cursor: 'default' }}>
                                        <div className="hf-habit-card-top">
                                            <Skeleton width={44} height={44} rounded="14px" />
                                            <Skeleton width={88} height={24} rounded="9999px" />
                                        </div>
                                        <Skeleton width="35%" height={11} className="mb-2" />
                                        <Skeleton width="72%" height={20} className="mb-2" />
                                        <Skeleton width="92%" height={14} className="mb-4" />
                                        <div className="flex gap-2 mb-4">
                                            <Skeleton width={64} height={24} rounded="9999px" />
                                            <Skeleton width={90} height={24} rounded="9999px" />
                                        </div>
                                        <div className="hf-habit-footer">
                                            <Skeleton width={96} height={28} />
                                            <Skeleton width={76} height={14} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : !loadError && habits.length === 0 ? (
                            <EmptyState
                                icon={<Sprout className="w-7 h-7" aria-hidden="true" />}
                                title="Plant your first daily anchor"
                                description="Consistency grows from small, repeatable commitments. Create your first habit from a template or build a custom schedule."
                                action={
                                    <Button
                                        variant="primary"
                                        size="lg"
                                        pill
                                        iconLeft={<Plus className="w-4 h-4" aria-hidden="true" />}
                                        onClick={openCreateModal}
                                    >
                                        Create Your First Habit
                                    </Button>
                                }
                            />
                        ) : (
                            <div className="hf-habit-grid">
                                {habits.map((habit, index) => (
                                    <HabitCard
                                        key={habit._id}
                                        habit={habit}
                                        index={index}
                                        onOpen={(id) => navigate(`/habit/${id}`)}
                                        onRequestDelete={setHabitToDelete}
                                    />
                                ))}
                                <AddHabitCard onCreate={openCreateModal} />
                            </div>
                        )}
                    </section>

                    {/* E. Achievement Spotlight — Secondary Botanical-Mineral Shelf */}
                    {!loading && user?.badges && user.badges.length > 0 && (
                        <AchievementSpotlight
                            badges={user.badges}
                            onViewAll={() => navigate('/achievements')}
                        />
                    )}
                </main>

                {createModalMounted && (
                    <Suspense fallback={null}>
                        <CreateHabitModal
                            open={showCreateModal}
                            onClose={() => setShowCreateModal(false)}
                            onSuccess={() => {
                                setShowCreateModal(false);
                                fetchHabits();
                                pushToast('success', 'Habit created and added to your workspace.');
                            }}
                        />
                    </Suspense>
                )}

                <ConfirmDialog
                    open={Boolean(habitToDelete)}
                    onClose={() => {
                        if (!deleting) setHabitToDelete(null);
                    }}
                    onConfirm={handleConfirmDelete}
                    title="Delete Habit"
                    description={
                        habitToDelete
                            ? `Delete "${habitToDelete.name}"? Logged check-ins and streak history for this habit will be permanently removed.`
                            : ''
                    }
                    confirmLabel="Delete Habit"
                    cancelLabel="Keep Habit"
                    loading={deleting}
                    destructive
                />

                <ToastRegion toasts={toasts} onDismiss={dismissToast} />
            </MotionConfig>
        </AppShell>
    );
}
