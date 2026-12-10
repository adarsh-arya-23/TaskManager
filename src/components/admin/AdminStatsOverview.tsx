import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity, TrendingUp, UserCheck, Users } from 'lucide-react';
import { ProgressBar } from '../ui';
import { PlatformStats } from './adminTypes';

export interface AdminStatsOverviewProps {
    stats: PlatformStats;
}

const KPI_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Four-card aggregate KPI grid displaying only genuine figures returned by GET /admin/stats.
 */
export const AdminStatsOverview: React.FC<AdminStatsOverviewProps> = ({ stats }) => {
    const shouldReduceMotion = useReducedMotion();

    const completionPct = Math.min(
        100,
        Math.max(0, Math.round(Number(stats.completionRate) || 0))
    );
    const activeUserPct =
        stats.totalUsers > 0
            ? Math.min(100, Math.round((stats.activeUsers / stats.totalUsers) * 100))
            : 0;

    const cardMotion = (idx: number) =>
        shouldReduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 8 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.24, delay: idx * 0.04, ease: KPI_EASE },
              };

    return (
        <section className="hf-admin-kpis" aria-label="Platform key metrics">
            <motion.div className="hf-admin-kpi-card" {...cardMotion(0)}>
                <div className="hf-admin-kpi-top">
                    <span className="hf-admin-kpi-label">Total Users</span>
                    <span className="hf-admin-kpi-icon" aria-hidden="true">
                        <Users className="w-4 h-4" />
                    </span>
                </div>
                <div>
                    <div className="hf-admin-kpi-val">{stats.totalUsers.toLocaleString()}</div>
                    <div className="hf-admin-kpi-sub">+{stats.newUsers} registered in 7d</div>
                </div>
            </motion.div>

            <motion.div className="hf-admin-kpi-card" {...cardMotion(1)}>
                <div className="hf-admin-kpi-top">
                    <span className="hf-admin-kpi-label">Total Habits</span>
                    <span className="hf-admin-kpi-icon hf-admin-kpi-icon--info" aria-hidden="true">
                        <Activity className="w-4 h-4" />
                    </span>
                </div>
                <div>
                    <div className="hf-admin-kpi-val">{stats.totalHabits.toLocaleString()}</div>
                    <div className="hf-admin-kpi-sub">Across all accounts</div>
                </div>
            </motion.div>

            <motion.div className="hf-admin-kpi-card" {...cardMotion(2)}>
                <div className="hf-admin-kpi-top">
                    <span className="hf-admin-kpi-label">Completion Rate</span>
                    <span className="hf-admin-kpi-icon" aria-hidden="true">
                        <TrendingUp className="w-4 h-4" />
                    </span>
                </div>
                <div className="flex flex-col gap-2">
                    <div>
                        <div className="hf-admin-kpi-val">{stats.completionRate}%</div>
                        <div className="hf-admin-kpi-sub">
                            {stats.completedLogs.toLocaleString()} / {stats.totalLogs.toLocaleString()} logs
                        </div>
                    </div>
                    <ProgressBar value={completionPct} label="Completion ratio" />
                </div>
            </motion.div>

            <motion.div className="hf-admin-kpi-card" {...cardMotion(3)}>
                <div className="hf-admin-kpi-top">
                    <span className="hf-admin-kpi-label">Active Users (7d)</span>
                    <span className="hf-admin-kpi-icon hf-admin-kpi-icon--info" aria-hidden="true">
                        <UserCheck className="w-4 h-4" />
                    </span>
                </div>
                <div className="flex flex-col gap-2">
                    <div>
                        <div className="hf-admin-kpi-val">{stats.activeUsers.toLocaleString()}</div>
                        <div className="hf-admin-kpi-sub">{activeUserPct}% of accounts</div>
                    </div>
                    <ProgressBar value={activeUserPct} label="7-day active share" />
                </div>
            </motion.div>
        </section>
    );
};

