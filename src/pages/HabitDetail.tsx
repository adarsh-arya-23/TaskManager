import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { addMonths, format, isFuture, parseISO, subMonths } from 'date-fns';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import api from '../utils/api';
import { DailyLog, Habit } from '../types';
import { useAuth } from '../contexts/AuthContext';
import {
    copyToClipboard,
    generateCSVExport,
    generatePDFReport,
    generateShareableReport,
} from '../utils/exportUtils';
import '../styles/habit-detail.css';
import AppShell from '../components/layout/AppShell';
import { Button, EmptyState, Skeleton, ToastItem, ToastRegion } from '../components/ui';
import { HabitHero } from '../components/habit-detail/HabitHero';
import { HabitStatsOverview } from '../components/habit-detail/HabitStatsOverview';
import { HabitCalendar } from '../components/habit-detail/HabitCalendar';
import { HabitActivityHeatmap } from '../components/habit-detail/HabitActivityHeatmap';
import { HabitTrendChart } from '../components/habit-detail/HabitTrendChart';
import { HabitInsightsPanel } from '../components/habit-detail/HabitInsightsPanel';
import { DayLogModal } from '../components/habit-detail/DayLogModal';

export default function HabitDetail() {
    const { habitId } = useParams<{ habitId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [habit, setHabit] = useState<Habit | null>(null);
    const [logs, setLogs] = useState<DailyLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<'not-found' | 'network' | null>(null);

    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [noteText, setNoteText] = useState('');
    const [savingLog, setSavingLog] = useState(false);
    const [exportingFormat, setExportingFormat] = useState<'pdf' | 'csv' | null>(null);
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
            }, 3800);
        },
        [dismissToast]
    );

    const fetchHabitData = useCallback(
        async (showSkeleton = false) => {
            if (!habitId) return;
            if (showSkeleton) {
                setLoading(true);
            }
            setLoadError(null);
            try {
                const [habitRes, logsRes] = await Promise.all([
                    api.get<Habit>(`/habits/${habitId}`),
                    api.get<DailyLog[]>(`/habits/${habitId}/logs`),
                ]);
                setHabit(habitRes.data);
                setLogs(logsRes.data);
            } catch (err: unknown) {
                console.error('Failed to fetch habit data:', err);
                const status = (err as { response?: { status?: number } })?.response?.status;
                setLoadError(status === 404 ? 'not-found' : 'network');
            } finally {
                setLoading(false);
            }
        },
        [habitId]
    );

    useEffect(() => {
        fetchHabitData(true);
    }, [fetchHabitData]);

    const handleToggleDay = useCallback(
        (date: Date) => {
            if (isFuture(date) || !habit) return;
            const dateStr = format(date, 'yyyy-MM-dd');
            const existing = logs.find(
                (l) => format(parseISO(l.date), 'yyyy-MM-dd') === dateStr
            );
            setSelectedDate(date);
            setNoteText(existing?.note || '');
            setShowNoteModal(true);
        },
        [habit, logs]
    );

    const selectedDateLog = useMemo(() => {
        if (!selectedDate) return undefined;
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        return logs.find((l) => format(parseISO(l.date), 'yyyy-MM-dd') === dateStr);
    }, [logs, selectedDate]);

    const handleSaveNote = async (completed: boolean) => {
        if (!selectedDate || !habit || !habitId || savingLog) return;
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const existing = logs.find(
            (l) => format(parseISO(l.date), 'yyyy-MM-dd') === dateStr
        );
        setSavingLog(true);
        try {
            if (existing) {
                await api.put(`/habits/${habitId}/logs/${existing._id}`, {
                    completed,
                    note: noteText,
                });
            } else {
                await api.post(`/habits/${habitId}/logs`, {
                    date: dateStr,
                    completed,
                    note: noteText,
                });
            }
            await fetchHabitData(false);
            setShowNoteModal(false);
            setNoteText('');
            pushToast(
                'success',
                completed
                    ? `Marked ${format(selectedDate, 'MMM d')} as completed.`
                    : `Marked ${format(selectedDate, 'MMM d')} as missed.`
            );
        } catch (err) {
            console.error('Failed to update log:', err);
            pushToast('danger', 'Failed to update check-in. Please try again.');
        } finally {
            setSavingLog(false);
        }
    };

    const handleExportPDF = async () => {
        if (!habit || exportingFormat) return;
        setExportingFormat('pdf');
        try {
            await generatePDFReport(habit, logs, user?.username || 'User');
            pushToast('success', 'PDF progress report downloaded.');
        } catch (err) {
            console.error('PDF export failed:', err);
            pushToast('danger', 'Failed to export PDF report. Please try again.');
        } finally {
            setExportingFormat(null);
        }
    };

    const handleExportCSV = async () => {
        if (!habit || exportingFormat) return;
        setExportingFormat('csv');
        try {
            await generateCSVExport(habit, logs);
            pushToast('success', 'CSV activity history downloaded.');
        } catch (err) {
            console.error('CSV export failed:', err);
            pushToast('danger', 'Failed to export CSV history. Please try again.');
        } finally {
            setExportingFormat(null);
        }
    };

    const handleShare = async () => {
        if (!habit) return;
        const summary = generateShareableReport(habit, logs, user?.username || 'User');
        const copied = await copyToClipboard(summary);
        pushToast(
            copied ? 'success' : 'danger',
            copied ? 'Shareable report copied to clipboard.' : 'Unable to copy to clipboard.'
        );
    };

    if (loading) {
        return (
            <AppShell pageLabel="Habit Detail">
                <main className="hf-hd" id="main-content" aria-busy="true" aria-label="Loading habit detail">
                    <div className="hf-hd-hero">
                        <div className="hf-hd-hero-top">
                            <Skeleton width={150} height={36} rounded="9999px" />
                            <div className="flex gap-2">
                                <Skeleton width={68} height={36} rounded="10px" />
                                <Skeleton width={68} height={36} rounded="10px" />
                                <Skeleton width={76} height={36} rounded="10px" />
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Skeleton width={56} height={56} rounded="16px" />
                            <div className="flex flex-col gap-2 flex-1">
                                <Skeleton width={90} height={12} />
                                <Skeleton width="45%" height={28} />
                                <Skeleton width="65%" height={14} />
                            </div>
                        </div>
                    </div>

                    <div className="hf-hd-stats">
                        {[0, 1, 2, 3].map((idx) => (
                            <div key={idx} className="hf-hd-stat-card">
                                <div className="hf-hd-stat-head">
                                    <Skeleton width={92} height={11} />
                                    <Skeleton width={32} height={32} rounded="9px" />
                                </div>
                                <Skeleton width={64} height={24} />
                            </div>
                        ))}
                    </div>

                    <div className="hf-hd-stage">
                        <div className="hf-hd-card">
                            <Skeleton width={160} height={20} />
                            <Skeleton width="100%" height={260} rounded="12px" />
                        </div>
                        <div className="hf-hd-stage-right">
                            <div className="hf-hd-card">
                                <Skeleton width={150} height={20} />
                                <Skeleton width="100%" height={140} rounded="12px" />
                            </div>
                            <div className="hf-hd-card">
                                <Skeleton width={140} height={20} />
                                <Skeleton width="100%" height={160} rounded="12px" />
                            </div>
                        </div>
                    </div>
                </main>
            </AppShell>
        );
    }

    if (!habit) {
        const isNotFound = loadError !== 'network';
        return (
            <AppShell pageLabel="Habit Detail">
                <main className="hf-hd" id="main-content">
                    <EmptyState
                        icon={<AlertCircle className="w-7 h-7" aria-hidden="true" />}
                        title={isNotFound ? 'Habit not found' : 'Unable to load habit'}
                        description={
                            isNotFound
                                ? 'This habit may have been deleted or moved. Return to your dashboard to select an active routine.'
                                : 'A network error prevented loading this habit workspace. Check your connection and try again.'
                        }
                        action={
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                {!isNotFound && (
                                    <Button
                                        variant="secondary"
                                        iconLeft={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
                                        onClick={() => fetchHabitData(true)}
                                    >
                                        Retry
                                    </Button>
                                )}
                                <Button
                                    variant="primary"
                                    pill
                                    iconLeft={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
                                    onClick={() => navigate('/dashboard')}
                                >
                                    Back to Dashboard
                                </Button>
                            </div>
                        }
                    />
                </main>
            </AppShell>
        );
    }

    const completedLogs = logs.filter((l) => l.completed);
    const missedLogs = logs.filter((l) => !l.completed);
    const completionRate = logs.length > 0 ? (completedLogs.length / logs.length) * 100 : 0;
    const xpEarned = habit.xpPerCompletion * habit.totalCompletions;
    const chartData = logs.slice(-30).map((l) => ({
        date: format(parseISO(l.date), 'MMM d'),
        completed: l.completed ? 1 : 0,
    }));

    return (
        <AppShell pageLabel={habit.name}>
            <MotionConfig reducedMotion="user">
                <main className="hf-hd" id="main-content">
                    <HabitHero
                        habit={habit}
                        onBack={() => navigate('/dashboard')}
                        onExportPDF={handleExportPDF}
                        onExportCSV={handleExportCSV}
                        onShare={handleShare}
                        exportingFormat={exportingFormat}
                    />

                    <HabitStatsOverview
                        completionRate={completionRate}
                        currentStreak={habit.currentStreak}
                        longestStreak={habit.longestStreak}
                        totalCompletions={habit.totalCompletions}
                        xpEarned={xpEarned}
                    />

                    <div className="hf-hd-workspace">
                        <div className="hf-hd-stage">
                            <HabitCalendar
                                currentMonth={currentMonth}
                                logs={logs}
                                onPrevMonth={() => setCurrentMonth(subMonths(currentMonth, 1))}
                                onNextMonth={() => setCurrentMonth(addMonths(currentMonth, 1))}
                                onSelectDay={handleToggleDay}
                            />

                            <div className="hf-hd-stage-right">
                                <HabitActivityHeatmap logs={logs} onSelectDay={handleToggleDay} />
                                <HabitTrendChart data={chartData} />
                            </div>
                        </div>

                        <HabitInsightsPanel
                            habit={habit}
                            logsCount={logs.length}
                            completedCount={completedLogs.length}
                            missedCount={missedLogs.length}
                            completionRate={completionRate}
                        />
                    </div>
                </main>

                <DayLogModal
                    open={showNoteModal}
                    selectedDate={selectedDate}
                    existingLog={selectedDateLog}
                    noteText={noteText}
                    saving={savingLog}
                    onNoteChange={setNoteText}
                    onClose={() => {
                        setShowNoteModal(false);
                        setNoteText('');
                    }}
                    onSave={handleSaveNote}
                />

                <ToastRegion toasts={toasts} onDismiss={dismissToast} />
            </MotionConfig>
        </AppShell>
    );
}
