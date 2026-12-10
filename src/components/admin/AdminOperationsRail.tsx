import React from 'react';
import { format, parseISO } from 'date-fns';
import {
    Activity,
    CheckCircle2,
    ClipboardList,
    Clock,
    FolderKanban,
    TrendingUp,
    UserPlus,
} from 'lucide-react';
import { Badge, ProgressBar } from '../ui';
import {
    AdminUserRecord,
    PlatformStats,
    RecentActivityLog,
    getUserInitials,
} from './adminTypes';

export interface AdminOperationsRailProps {
    stats: PlatformStats;
    users: AdminUserRecord[];
    recentActivity: RecentActivityLog[];
}

function formatActivityTime(raw?: string): string {
    if (!raw) return '';
    const parsed = parseISO(raw);
    if (!Number.isNaN(parsed.getTime())) {
        return format(parsed, 'MMM d');
    }
    const fallback = new Date(raw);
    return Number.isNaN(fallback.getTime()) ? '' : format(fallback, 'MMM d');
}

/**
 * Right operational column displaying real aggregate platform metrics,
 * live GET /admin/recent-activity check-ins, and the top XP leaderboard.
 */
export const AdminOperationsRail: React.FC<AdminOperationsRailProps> = ({
    stats,
    users,
    recentActivity,
}) => {
    const summaryRows = [
        { label: 'Total Log Entries', value: stats.totalLogs, Icon: ClipboardList },
        { label: 'Completed Logs', value: stats.completedLogs, Icon: CheckCircle2 },
        { label: 'Habit Categories', value: stats.habitsByCategory.length, Icon: FolderKanban },
        { label: 'Users This Week', value: stats.newUsers, Icon: UserPlus },
    ];

    const topUsers = [...users].sort((a, b) => b.totalXP - a.totalXP).slice(0, 5);
    const maxXP = Math.max(...topUsers.map((u) => u.totalXP), 1);

    return (
        <aside className="hf-admin-rail" aria-label="Platform telemetry and leaderboard">
            {/* Platform Summary */}
            <section
                className="hf-admin-panel hf-admin-panel-pad"
                aria-labelledby="adm-summary-heading"
            >
                <div className="hf-admin-sec-head hf-admin-sec-head--flush">
                    <div className="hf-admin-sec-title-row">
                        <span className="hf-admin-kpi-icon" aria-hidden="true">
                            <Activity className="w-4 h-4" />
                        </span>
                        <h2 id="adm-summary-heading" className="hf-admin-sec-title">
                            Platform Summary
                        </h2>
                    </div>
                </div>

                <div>
                    {summaryRows.map((row) => {
                        const IconComp = row.Icon;
                        return (
                            <div key={row.label} className="hf-admin-summary-row">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <IconComp
                                        className="w-4 h-4 flex-shrink-0"
                                        style={{ color: 'var(--hf-accent-text)' }}
                                        aria-hidden="true"
                                    />
                                    <span
                                        className="text-sm truncate"
                                        style={{ color: 'var(--hf-text-secondary)' }}
                                    >
                                        {row.label}
                                    </span>
                                </div>
                                <span
                                    className="hf-mono text-sm font-semibold flex-shrink-0"
                                    style={{ color: 'var(--hf-text-primary)' }}
                                >
                                    {row.value.toLocaleString()}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Recent Platform Activity */}
            <section
                className="hf-admin-panel hf-admin-panel-pad"
                aria-labelledby="adm-recent-heading"
            >
                <div className="hf-admin-sec-head hf-admin-sec-head--flush">
                    <div className="hf-admin-sec-title-row">
                        <span className="hf-admin-kpi-icon hf-admin-kpi-icon--info" aria-hidden="true">
                            <Clock className="w-4 h-4" />
                        </span>
                        <h2 id="adm-recent-heading" className="hf-admin-sec-title">
                            Recent Activity
                        </h2>
                    </div>
                    <Badge variant="neutral">{recentActivity.length}</Badge>
                </div>

                {recentActivity.length > 0 ? (
                    <div>
                        {recentActivity.slice(0, 5).map((entry) => (
                            <div key={entry._id} className="hf-admin-activity-row">
                                <div className="min-w-0 flex-1">
                                    <div
                                        className="text-sm font-medium truncate"
                                        style={{ color: 'var(--hf-text-primary)' }}
                                    >
                                        {entry.userId?.username || 'User'}
                                    </div>
                                    <div
                                        className="text-xs truncate"
                                        style={{ color: 'var(--hf-text-muted)' }}
                                    >
                                        {entry.habitId?.name || 'Habit check-in'}
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                    <Badge variant={entry.completed ? 'success' : 'danger'}>
                                        {entry.completed ? 'Done' : 'Missed'}
                                    </Badge>
                                    <span
                                        className="hf-mono text-[11px]"
                                        style={{ color: 'var(--hf-text-muted)' }}
                                    >
                                        {formatActivityTime(entry.date || entry.createdAt)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p
                        className="text-sm text-center py-4"
                        style={{ color: 'var(--hf-text-muted)' }}
                    >
                        No recent activity logs yet.
                    </p>
                )}
            </section>

            {/* Top Users by XP */}
            <section
                className="hf-admin-panel hf-admin-panel-pad hf-admin-rail-wide"
                aria-labelledby="adm-top-heading"
            >
                <div className="hf-admin-sec-head hf-admin-sec-head--flush">
                    <div className="hf-admin-sec-title-row">
                        <span className="hf-admin-kpi-icon" aria-hidden="true">
                            <TrendingUp className="w-4 h-4" />
                        </span>
                        <h2 id="adm-top-heading" className="hf-admin-sec-title">
                            Top Users by XP
                        </h2>
                    </div>
                </div>

                {topUsers.length > 0 ? (
                    <div className="flex flex-col gap-3.5">
                        {topUsers.map((u, idx) => (
                            <div key={u._id} className="flex items-center gap-3">
                                <span
                                    className="hf-mono text-xs font-semibold w-6 text-center flex-shrink-0"
                                    style={{
                                        color:
                                            idx === 0
                                                ? 'var(--hf-warning-fg)'
                                                : 'var(--hf-text-muted)',
                                    }}
                                >
                                    #{idx + 1}
                                </span>

                                <span
                                    className={`hf-admin-avatar ${
                                        u.role === 'admin' ? 'hf-admin-avatar--admin' : ''
                                    }`.trim()}
                                    style={{ width: 28, height: 28, fontSize: '0.7rem' }}
                                    aria-hidden="true"
                                >
                                    {getUserInitials(u.username)}
                                </span>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span
                                            className="text-xs font-semibold truncate"
                                            style={{ color: 'var(--hf-text-primary)' }}
                                        >
                                            {u.username}
                                        </span>
                                        <span
                                            className="hf-mono text-xs font-semibold flex-shrink-0"
                                            style={{ color: 'var(--hf-accent-text)' }}
                                        >
                                            {u.totalXP} XP
                                        </span>
                                    </div>
                                    <ProgressBar
                                        value={u.totalXP}
                                        max={maxXP}
                                        label={`${u.username} XP relative progress`}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p
                        className="text-sm text-center py-4"
                        style={{ color: 'var(--hf-text-muted)' }}
                    >
                        No users found.
                    </p>
                )}
            </section>
        </aside>
    );
};

