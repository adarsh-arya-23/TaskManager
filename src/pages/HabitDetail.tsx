import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Habit, DailyLog } from '../types';
import {
    ArrowLeft, Flame, Trophy, Calendar as CalendarIcon,
    TrendingUp, Check, X, Download, FileText, Share2,
    ChevronLeft, ChevronRight, BarChart2, Target,
    Activity, CheckCircle, Bell
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { generatePDFReport, generateCSVExport, generateShareableReport, copyToClipboard } from '../utils/exportUtils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isFuture, parseISO, addMonths, subMonths } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/* ─── Difficulty config ─────────────────────────────── */
const DIFF_CFG = {
    easy: { label: 'Easy', color: '#16a34a', bg: 'rgba(22,163,74,0.08)', border: '#bbf7d0', stars: '★' },
    medium: { label: 'Medium', color: '#d97706', bg: 'rgba(217,119,6,0.08)', border: '#fde68a', stars: '★★' },
    hard: { label: 'Hard', color: '#dc2626', bg: 'rgba(220,38,38,0.08)', border: '#fecaca', stars: '★★★' },
} as const;

/* ─── Reusable StatCard ─────────────────────────────── */
function StatCard({
    icon, label, value, sub, accent = '#16a34a',
}: { icon: React.ReactNode; label: string; value: string | number; sub?: string; accent?: string }) {
    return (
        <div className="hd-stat-card">
            <div className="hd-stat-icon-wrap" style={{ background: `${accent}14`, color: accent }}>
                {icon}
            </div>
            <div className="hd-stat-body">
                <p className="hd-stat-label">{label}</p>
                <p className="hd-stat-value">{value}</p>
                {sub && <p className="hd-stat-sub">{sub}</p>}
            </div>
        </div>
    );
}

/* ─── Reusable SectionCard ──────────────────────────── */
function SectionCard({ title, icon, topRight, children }: {
    title: string;
    icon?: React.ReactNode;
    topRight?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className="hd-section-card">
            <div className="hd-section-header">
                <div className="flex items-center gap-2">
                    {icon && <span className="hd-section-icon">{icon}</span>}
                    <h2 className="hd-section-title">{title}</h2>
                </div>
                {topRight}
            </div>
            <div className="hd-section-body">{children}</div>
        </div>
    );
}


/* ═══════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════ */
export default function HabitDetail() {
    const { habitId } = useParams<{ habitId: string }>();
    const navigate = useNavigate();
    const [habit, setHabit] = useState<Habit | null>(null);
    const [logs, setLogs] = useState<DailyLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [noteText, setNoteText] = useState('');
    const [exportMessage, setExportMessage] = useState('');
    const showExport = (msg: string) => { setExportMessage(msg); setTimeout(() => setExportMessage(''), 3500); };
    const { user } = useAuth();

    useEffect(() => { if (habitId) fetchHabitData(); }, [habitId]);

    const fetchHabitData = async () => {
        try {
            const [habitRes, logsRes] = await Promise.all([
                api.get<Habit>(`/habits/${habitId}`),
                api.get<DailyLog[]>(`/habits/${habitId}/logs`),
            ]);
            setHabit(habitRes.data);
            setLogs(logsRes.data);
        } catch (e) {
            console.error('Failed to fetch habit data:', e);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleDay = (date: Date) => {
        if (isFuture(date) || !habit) return;
        const dateStr = format(date, 'yyyy-MM-dd');
        const existing = logs.find(l => format(parseISO(l.date), 'yyyy-MM-dd') === dateStr);
        setSelectedDate(date);
        setNoteText(existing?.note || '');
        setShowNoteModal(true);
    };

    const handleSaveNote = async (completed: boolean) => {
        if (!selectedDate || !habit) return;
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const existing = logs.find(l => format(parseISO(l.date), 'yyyy-MM-dd') === dateStr);
        try {
            if (existing) {
                await api.put(`/habits/${habitId}/logs/${existing._id}`, { completed, note: noteText });
            } else {
                await api.post(`/habits/${habitId}/logs`, { date: dateStr, completed, note: noteText });
            }
            fetchHabitData();
            setShowNoteModal(false);
            setNoteText('');
        } catch (e) {
            console.error('Failed to update log:', e);
        }
    };


    /* ── Loading ── */
    if (loading) {
        return (
            <div className="hd-root flex items-center justify-center min-h-screen">
                <div className="hd-spinner" aria-label="Loading" />
            </div>
        );
    }

    /* ── Not found ── */
    if (!habit) {
        return (
            <div className="hd-root flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--hd-text)' }}>
                        Habit not found
                    </h2>
                    <button onClick={() => navigate('/dashboard')} className="hd-cta-btn">
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    /* ── Derived data ── */
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const completedLogs = logs.filter(l => l.completed);
    const missedLogs = logs.filter(l => !l.completed);
    const completionRate = logs.length > 0 ? (completedLogs.length / logs.length) * 100 : 0;
    const chartData = logs.slice(-30).map(l => ({
        date: format(parseISO(l.date), 'MMM d'),
        completed: l.completed ? 1 : 0,
    }));
    const diff = DIFF_CFG[habit.difficultyLevel] ?? DIFF_CFG.easy;

    return (
        <div className="hd-root">

            {/* ══ LEFT NAV SIDEBAR ══ */}
            <nav className="hd-sidebar" aria-label="Habit navigation">
                <div className="hd-sidebar-logo">
                    <div className="hd-logo-icon" aria-hidden="true" style={{ background: habit.color }}>
                        <span className="text-lg">💪</span>
                    </div>
                    <div>
                        <p className="hd-logo-title">{habit.name}</p>
                        <p className="hd-logo-sub">{habit.category || 'Habit'}</p>
                    </div>
                </div>

                {/* Stat cards stacked vertically */}
                <div className="hd-sidebar-stat-cards">
                    <StatCard icon={<TrendingUp className="w-4 h-4" />} label="Completion Rate" value={`${completionRate.toFixed(0)}%`} sub={`${completedLogs.length} of ${logs.length} days`} accent="#16a34a" />
                    <StatCard icon={<Flame className="w-4 h-4" />} label="Current Streak" value={`${habit.currentStreak}d`} sub="Keep it going!" accent="#f97316" />
                    <StatCard icon={<Trophy className="w-4 h-4" />} label="Best Streak" value={`${habit.longestStreak}d`} sub="Personal record" accent="#d97706" />
                    <StatCard icon={<CheckCircle className="w-4 h-4" />} label="Total Completions" value={habit.totalCompletions} sub="All time" accent="#0ea5e9" />
                </div>

                {/* Quick Export */}
                <div className="hd-sidebar-export-card">
                    <div className="hd-sidebar-export-header">
                        <Download className="w-4 h-4" style={{ color: '#16a34a' }} />
                        <span className="hd-sidebar-export-title">Quick Export</span>
                    </div>
                    {exportMessage && (
                        <div className="hd-export-toast" role="status" style={{ marginBottom: '0.5rem', fontSize: '0.75rem' }}>
                            {exportMessage}
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                        <button
                            className="hd-rp-action-btn"
                            onClick={() => { generatePDFReport(habit!, logs, user?.username || 'User'); showExport('✅ PDF downloaded!'); }}
                            aria-label="Download PDF"
                        >
                            <FileText className="w-4 h-4" style={{ color: '#dc2626' }} />
                            <span>PDF Report</span>
                        </button>
                        <button
                            className="hd-rp-action-btn"
                            onClick={() => { generateCSVExport(habit!, logs); showExport('✅ CSV downloaded!'); }}
                            aria-label="Download CSV"
                        >
                            <Download className="w-4 h-4" style={{ color: '#16a34a' }} />
                            <span>CSV History</span>
                        </button>
                        <button
                            className="hd-rp-action-btn"
                            onClick={async () => { const t = generateShareableReport(habit!, logs, user?.username || 'User'); const ok = await copyToClipboard(t); showExport(ok ? '✅ Copied!' : '❌ Failed'); }}
                            aria-label="Share report"
                        >
                            <Share2 className="w-4 h-4" style={{ color: '#0ea5e9' }} />
                            <span>Share Report</span>
                        </button>
                    </div>
                </div>

                {/* Quick stats */}
                <div className="hd-sidebar-stats">
                    <div className="hd-sidebar-stat">
                        <Flame className="w-4 h-4" style={{ color: '#f97316' }} />
                        <div>
                            <p className="hd-sidebar-stat-val">{habit.currentStreak}d</p>
                            <p className="hd-sidebar-stat-lbl">Streak</p>
                        </div>
                    </div>
                    <div className="hd-sidebar-stat">
                        <Target className="w-4 h-4" style={{ color: '#16a34a' }} />
                        <div>
                            <p className="hd-sidebar-stat-val">{completionRate.toFixed(0)}%</p>
                            <p className="hd-sidebar-stat-lbl">Rate</p>
                        </div>
                    </div>
                </div>

                {/* Back link */}
                <button
                    onClick={() => navigate('/dashboard')}
                    className="hd-back-btn"
                    aria-label="Back to Dashboard"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Dashboard
                </button>
            </nav>

            {/* ══ CONTENT GRID: main + right panel ══ */}
            <div className="hd-content-grid">

                {/* ══ MAIN CONTENT ══ */}
                <div className="hd-main">


                    {/* ── Topbar ── */}
                    <header className="hd-topbar" id="overview">
                        <div>
                            <div className="flex items-center gap-2 mb-0.5">
                                <div
                                    className="hd-habit-icon-sm"
                                    style={{ background: habit.color }}
                                    aria-hidden="true"
                                >
                                    <span className="text-base">💪</span>
                                </div>
                                <h1 className="hd-page-title">{habit.name}</h1>
                            </div>
                            <p className="hd-page-sub">{habit.description}</p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                            {/* Difficulty pill */}
                            <span
                                className="hd-diff-pill"
                                style={{ background: diff.bg, color: diff.color, borderColor: diff.border }}
                            >
                                {diff.stars} {diff.label}
                            </span>
                            {/* Goal type */}
                            <span className="hd-goal-pill">
                                {habit.goalType === 'daily' ? '📅 Daily' : '📊 Weekly'}
                            </span>
                            {/* Reminder */}
                            {habit.reminderEnabled && habit.reminderTime && (
                                <span className="hd-reminder-pill">
                                    <Bell className="w-3 h-3" /> {habit.reminderTime}
                                </span>
                            )}
                            <ThemeToggle />
                        </div>
                    </header>




                    {/* ── 2-col layout: Calendar | Heatmap+Trend ── */}
                    <div className="hd-quad-grid">

                        {/* LEFT ─ Activity Calendar (full height) */}
                        <div className="hd-quad-left" id="calendar">
                            <SectionCard
                                title="Activity Calendar"
                                icon={<CalendarIcon className="w-4 h-4" style={{ color: '#16a34a' }} />}
                                topRight={
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="hd-icon-btn" aria-label="Previous month">
                                            <ChevronLeft className="w-4 h-4" />
                                        </button>
                                        <span className="hd-month-label">{format(currentMonth, 'MMM yyyy')}</span>
                                        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="hd-icon-btn" aria-label="Next month">
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                }
                            >
                                <div className="hd-cal-week-headers">
                                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                                        <div key={d} className="hd-cal-day-label">{d}</div>
                                    ))}
                                </div>
                                <div className="hd-cal-grid" role="grid" aria-label="Activity calendar">
                                    {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                                        <div key={`e-${i}`} role="gridcell" aria-hidden="true" />
                                    ))}
                                    {daysInMonth.map(day => {
                                        const dateStr = format(day, 'yyyy-MM-dd');
                                        const log = logs.find(l => format(parseISO(l.date), 'yyyy-MM-dd') === dateStr);
                                        const done = log?.completed;
                                        const missed = log && !log.completed;
                                        const todayDay = isToday(day);
                                        const future = isFuture(day);
                                        const hasNote = log?.note?.trim().length;
                                        let cellClass = 'hd-cal-cell';
                                        if (done) cellClass += ' hd-cal-done';
                                        else if (missed) cellClass += ' hd-cal-missed';
                                        else if (todayDay) cellClass += ' hd-cal-today';
                                        else if (future) cellClass += ' hd-cal-future';
                                        else cellClass += ' hd-cal-empty';
                                        return (
                                            <button key={dateStr} role="gridcell" onClick={() => handleToggleDay(day)} disabled={future} className={cellClass}
                                                title={`${format(day, 'MMM d')}${done ? ' · Completed' : missed ? ' · Missed' : ''}${hasNote ? ` · 📝 ${log!.note}` : ''}`}
                                                aria-label={`${format(day, 'MMMM d')}${done ? ', completed' : missed ? ', missed' : ''}`} aria-pressed={Boolean(done)}>
                                                <span className="hd-cal-day-num">{format(day, 'd')}</span>
                                                {hasNote && <span className="hd-cal-note-dot" aria-hidden="true" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="hd-cal-legend">
                                    {[{ cls: 'hd-leg-done', label: 'Completed' }, { cls: 'hd-leg-missed', label: 'Missed' }, { cls: 'hd-leg-today', label: 'Today' }].map(({ cls, label }) => (
                                        <div key={label} className="flex items-center gap-1.5">
                                            <div className={`hd-leg-swatch ${cls}`} aria-hidden="true" />
                                            <span className="hd-leg-label">{label}</span>
                                        </div>
                                    ))}
                                </div>
                            </SectionCard>
                        </div>

                        {/* RIGHT ─ Heatmap (top) + Trend (bottom) */}
                        <div className="hd-quad-right-col">

                            {/* Heatmap */}
                            <SectionCard
                                title="Activity Heatmap"
                                icon={<Activity className="w-4 h-4" style={{ color: '#16a34a' }} />}
                                topRight={<span className="hd-section-badge">Last 12 weeks</span>}
                            >
                                <div id="heatmap" className="overflow-x-auto">
                                    <div className="hd-heatmap-wrap">
                                        <div className="flex gap-1 mb-1.5 pl-8">
                                            {Array.from({ length: 12 }).map((_, wi) => {
                                                const d = new Date();
                                                d.setDate(d.getDate() - (11 - wi) * 7);
                                                return (
                                                    <div key={wi} className="flex-1 min-w-[14px]">
                                                        {wi % 3 === 0 && (
                                                            <span className="hd-heatmap-month">{format(d, 'MMM')}</span>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((dayName, di) => (
                                            <div key={dayName} className="flex gap-1 items-center">
                                                <div className="hd-heatmap-day-lbl">{dayName}</div>
                                                <div className="flex gap-1 flex-1">
                                                    {Array.from({ length: 12 }).map((_, wi) => {
                                                        const cd = new Date();
                                                        cd.setDate(cd.getDate() - (11 - wi) * 7 - (cd.getDay() - di));
                                                        const ds = format(cd, 'yyyy-MM-dd');
                                                        const log = logs.find(l => format(parseISO(l.date), 'yyyy-MM-dd') === ds);
                                                        const future = isFuture(cd);
                                                        let cellCls = 'hd-heat-cell';
                                                        if (future) cellCls += ' hd-heat-future';
                                                        else if (log?.completed) cellCls += ' hd-heat-done';
                                                        else if (log && !log.completed) cellCls += ' hd-heat-missed';
                                                        else cellCls += ' hd-heat-empty';
                                                        return (
                                                            <button key={`${wi}-${di}`} className={cellCls}
                                                                onClick={() => !future && handleToggleDay(cd)}
                                                                title={`${ds}${log?.completed ? ' · Completed' : log ? ' · Missed' : ''}${log?.note ? ` · 📝 ${log.note}` : ''}`}
                                                                aria-label={`${ds}${log?.completed ? ', completed' : log ? ', missed' : ''}`}
                                                            />
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                        <div className="hd-heatmap-legend">
                                            <span className="hd-heatmap-legend-label">Less</span>
                                            {['hd-heat-empty', 'hd-heat-done hd-heat-done-25', 'hd-heat-done hd-heat-done-50', 'hd-heat-done hd-heat-done-75', 'hd-heat-done'].map((c, i) => (
                                                <div key={i} className={`hd-heat-leg-cell ${c}`} aria-hidden="true" />
                                            ))}
                                            <span className="hd-heatmap-legend-label">More</span>
                                            <div className="hd-heat-leg-cell hd-heat-missed" aria-hidden="true" />
                                            <span className="hd-heatmap-legend-label">Missed</span>
                                        </div>
                                    </div>
                                </div>
                            </SectionCard>

                            {/* 30-Day Trend */}
                            {chartData.length > 0 ? (
                                <SectionCard
                                    title="30-Day Trend"
                                    icon={<TrendingUp className="w-3.5 h-3.5" style={{ color: '#16a34a' }} />}
                                    topRight={<span className="hd-section-badge">{chartData.length} pts</span>}
                                >
                                    <div id="trend" className="hd-chart-wrap" style={{ display: 'flex', flexDirection: 'column' }}>
                                        <ResponsiveContainer width="100%" height="100%" minHeight={100}>
                                            <LineChart data={chartData} margin={{ top: 4, right: 8, left: -28, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="var(--hd-border)" />
                                                <XAxis dataKey="date" stroke="var(--hd-text-muted)" tick={{ fontSize: 10 }} tickLine={false} />
                                                <YAxis stroke="var(--hd-text-muted)" tick={{ fontSize: 10 }} tickLine={false} ticks={[0, 1]} tickFormatter={v => v === 1 ? '✓' : '✕'} />
                                                <Tooltip
                                                    contentStyle={{ background: 'var(--hd-surface)', border: '1px solid var(--hd-border)', borderRadius: '8px', fontSize: '11px', color: 'var(--hd-text)' }}
                                                    formatter={(v: any) => [v === 1 ? 'Completed ✓' : 'Missed ✕', '']}
                                                />
                                                <Line type="monotone" dataKey="completed" stroke="#16a34a" strokeWidth={2} dot={{ fill: '#16a34a', r: 2.5, strokeWidth: 0 }} activeDot={{ r: 4, strokeWidth: 0 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </SectionCard>
                            ) : (
                                <SectionCard
                                    title="30-Day Trend"
                                    icon={<TrendingUp className="w-4 h-4" style={{ color: '#16a34a' }} />}
                                >
                                    <div className="hd-quad-empty">
                                        <TrendingUp className="w-8 h-8" style={{ color: 'var(--hd-text-muted)', opacity: 0.4 }} />
                                        <p className="hd-quad-empty-text">No log data yet.<br />Complete habits to see your trend.</p>
                                    </div>
                                </SectionCard>
                            )}

                        </div>{/* /hd-quad-right-col */}

                    </div>{/* /hd-quad-grid */}

                </div>{/* /hd-main */}

                {/* ══ RIGHT PANEL ══ */}
                <aside className="hd-right-panel" aria-label="Habit insights">

                    {/* ── Stats Summary ── */}
                    <div className="hd-rp-card">
                        <div className="hd-rp-card-header">
                            <BarChart2 className="w-4 h-4" style={{ color: '#16a34a' }} />
                            <span className="hd-rp-card-title">Overview</span>
                        </div>
                        <div className="hd-rp-overview-grid">
                            {[
                                { label: 'Rate', value: `${completionRate.toFixed(0)}%`, color: '#16a34a' },
                                { label: 'Streak', value: `${habit.currentStreak}d`, color: '#f97316' },
                                { label: 'Best', value: `${habit.longestStreak}d`, color: '#d97706' },
                                { label: 'Total', value: habit.totalCompletions, color: '#0ea5e9' },
                                { label: 'Missed', value: missedLogs.length, color: '#ef4444' },
                                { label: 'XP/day', value: `+${habit.xpPerCompletion}`, color: '#8b5cf6' },
                            ].map(({ label, value, color }) => (
                                <div key={label} className="hd-rp-overview-cell">
                                    <p className="hd-rp-overview-val" style={{ color }}>{value}</p>
                                    <p className="hd-rp-overview-label">{label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Completion progress ring ── */}
                    <div className="hd-rp-card">
                        <div className="hd-rp-card-header">
                            <TrendingUp className="w-4 h-4" style={{ color: '#16a34a' }} />
                            <span className="hd-rp-card-title">Completion</span>
                        </div>
                        <div className="hd-rp-ring-wrap">
                            <svg className="hd-rp-ring" viewBox="0 0 64 64" aria-hidden="true">
                                <circle cx="32" cy="32" r="28" fill="none" stroke="var(--hd-border)" strokeWidth="6" />
                                <circle cx="32" cy="32" r="28" fill="none" stroke="#16a34a" strokeWidth="6"
                                    strokeDasharray={`${2 * Math.PI * 28}`}
                                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - completionRate / 100)}`}
                                    strokeLinecap="round"
                                    style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 0.6s ease' }}
                                />
                            </svg>
                            <div className="hd-rp-ring-inner">
                                <span className="hd-rp-ring-pct">{completionRate.toFixed(0)}%</span>
                                <span className="hd-rp-ring-sub">done</span>
                            </div>
                        </div>
                        <div className="hd-rp-ring-stats">
                            <div className="hd-rp-ring-stat">
                                <span className="hd-rp-ring-stat-val" style={{ color: '#16a34a' }}>{completedLogs.length}</span>
                                <span className="hd-rp-ring-stat-lbl">Done</span>
                            </div>
                            <div className="hd-rp-ring-stat">
                                <span className="hd-rp-ring-stat-val" style={{ color: '#ef4444' }}>{missedLogs.length}</span>
                                <span className="hd-rp-ring-stat-lbl">Missed</span>
                            </div>
                            <div className="hd-rp-ring-stat">
                                <span className="hd-rp-ring-stat-val">{logs.length}</span>
                                <span className="hd-rp-ring-stat-lbl">Total</span>
                            </div>
                        </div>
                    </div>

                    {/* ── Habit details ── */}
                    <div className="hd-rp-card">
                        <div className="hd-rp-card-header">
                            <Target className="w-4 h-4" style={{ color: '#16a34a' }} />
                            <span className="hd-rp-card-title">Details</span>
                        </div>
                        {[
                            { label: 'Goal', value: habit.goalType === 'daily' ? 'Daily' : 'Weekly' },
                            { label: 'Difficulty', value: `${diff.label} · ${diff.stars}` },
                            { label: 'XP earned', value: `${habit.xpPerCompletion * habit.totalCompletions} XP` },
                            { label: 'Started', value: format(parseISO(habit.createdAt), 'MMM d, yyyy') },
                            ...(habit.reminderEnabled && habit.reminderTime ? [{ label: 'Reminder', value: habit.reminderTime }] : []),
                        ].map(({ label, value }) => (
                            <div key={label} className="hd-rp-detail-row">
                                <span className="hd-rp-detail-label">{label}</span>
                                <span className="hd-rp-detail-value">{value}</span>
                            </div>
                        ))}
                    </div>

                    {/* ── Insights ── */}
                    <div className="hd-rp-insights">
                        <div className="hd-rp-card-header" style={{ marginBottom: '0.625rem' }}>
                            <Activity className="w-4 h-4" style={{ color: '#16a34a' }} />
                            <span className="hd-rp-card-title">Insights</span>
                        </div>
                        {completionRate >= 80 && <p className="hd-insight-item hd-insight-good">🔥 Excellent consistency! You're in the top tier.</p>}
                        {completionRate >= 50 && completionRate < 80 && <p className="hd-insight-item hd-insight-mid">📈 Good progress. Aim for 5 more completions this week.</p>}
                        {completionRate < 50 && logs.length > 0 && <p className="hd-insight-item hd-insight-low">💡 Try scheduling a daily reminder to boost consistency.</p>}
                        {habit.currentStreak >= 7 && <p className="hd-insight-item hd-insight-good">⚡ {habit.currentStreak}-day streak! You're unstoppable.</p>}
                        {habit.currentStreak === 0 && <p className="hd-insight-item hd-insight-low">🎯 Start a new streak today — it all begins with one day.</p>}
                        {logs.length === 0 && <p className="hd-insight-item hd-insight-mid">📋 No data yet. Log your first completion to see insights.</p>}
                    </div>

                </aside>

            </div>{/* /hd-content-grid */}

            {/* ══ Note / Log Modal ══ */}
            {showNoteModal && selectedDate && (
                <div
                    className="hd-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-title"
                    onClick={(e) => e.target === e.currentTarget && setShowNoteModal(false)}
                >
                    <div className="hd-modal">
                        <div className="hd-modal-header">
                            <div>
                                <h3 id="modal-title" className="hd-modal-title">
                                    {format(selectedDate, 'MMMM d, yyyy')}
                                </h3>
                                <p className="hd-modal-sub">Mark this day and optionally add a note</p>
                            </div>
                            <button
                                onClick={() => { setShowNoteModal(false); setNoteText(''); }}
                                className="hd-icon-btn"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Status selection */}
                        <div className="hd-modal-status">
                            <label className="hd-modal-label">Did you complete this habit?</label>
                            <div className="hd-modal-status-row">
                                <button
                                    onClick={() => handleSaveNote(true)}
                                    className="hd-modal-status-btn hd-modal-done"
                                    aria-label="Mark as completed"
                                >
                                    <Check className="w-5 h-5" aria-hidden="true" />
                                    <span>Completed</span>
                                </button>
                                <button
                                    onClick={() => handleSaveNote(false)}
                                    className="hd-modal-status-btn hd-modal-missed"
                                    aria-label="Mark as missed"
                                >
                                    <X className="w-5 h-5" aria-hidden="true" />
                                    <span>Missed</span>
                                </button>
                            </div>
                        </div>

                        {/* Note field */}
                        <div className="hd-modal-note">
                            <label className="hd-modal-label" htmlFor="habit-note">
                                Note <span style={{ color: 'var(--hd-text-muted)' }}>(optional)</span>
                            </label>
                            <textarea
                                id="habit-note"
                                value={noteText}
                                onChange={e => setNoteText(e.target.value)}
                                className="hd-modal-textarea"
                                rows={3}
                                placeholder="e.g. 'Ran 5km today!' or 'Missed due to travel'"
                            />
                        </div>

                        <button
                            onClick={() => { setShowNoteModal(false); setNoteText(''); }}
                            className="hd-modal-cancel"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
