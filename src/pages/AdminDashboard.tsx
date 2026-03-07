import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { User } from '../types';
import api from '../utils/api';
import {
    ArrowLeft, Users, Activity, TrendingUp, Shield,
    BarChart3, UserCheck, Search, Edit2, Download,
    FileType, X, Save, Trash2, ChevronLeft, ChevronRight,
    CheckCircle2, AlertCircle, Database, Cpu, Server,
    Bell, RefreshCw, Crown, User as UserIcon,
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { generateFullUserPDFReport, generateFullUserCSVExport } from '../utils/exportUtils';

/* ─────────────────────────────────────────────────
   Types
─────────────────────────────────────────────────*/
interface PlatformStats {
    totalUsers: number;
    totalHabits: number;
    totalLogs: number;
    completedLogs: number;
    completionRate: string;
    newUsers: number;
    activeUsers: number;
    habitsByCategory: { _id: string; count: number }[];
}

const PAGE_SIZE = 8;

/* ─────────────────────────────────────────────────
   Category colour palette (vibrant dashboard gradients)
─────────────────────────────────────────────────*/
const CAT_GRADIENTS = [
    'linear-gradient(90deg,#10b981,#34d399)',
    'linear-gradient(90deg,#3b82f6,#06b6d4)',
    'linear-gradient(90deg,#f59e0b,#f97316)',
    'linear-gradient(90deg,#8b5cf6,#ec4899)',
    'linear-gradient(90deg,#ef4444,#f97316)',
    'linear-gradient(90deg,#06b6d4,#6366f1)',
    'linear-gradient(90deg,#f97316,#fbbf24)',
    'linear-gradient(90deg,#6366f1,#8b5cf6)',
];

/* ─────────────────────────────────────────────────
   Sub-components
─────────────────────────────────────────────────*/

/** KPI Stat Card */
function StatCard({
    icon, label, value, sub, growth, gradientFrom, gradientTo, barPct,
}: {
    icon: React.ReactNode;
    label: string;
    value: string | number;
    sub?: string;
    growth?: string;
    gradientFrom: string;
    gradientTo: string;
    barPct?: number;
}) {
    return (
        <div className="adm-stat-card">
            <div className="flex items-start justify-between">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `linear-gradient(135deg,${gradientFrom},${gradientTo})`, boxShadow: `0 4px 12px ${gradientFrom}44` }}
                >
                    {icon}
                </div>
                {growth && <span className="adm-growth-badge">{growth}</span>}
            </div>
            <div>
                <p className="adm-stat-value">{value}</p>
                <p className="adm-stat-label">{label}</p>
                {sub && <p className="adm-stat-sub">{sub}</p>}
            </div>
            {typeof barPct === 'number' && (
                <div className="adm-bar-track">
                    <div
                        className="adm-bar-fill"
                        style={{ width: `${barPct}%`, background: `linear-gradient(90deg,${gradientFrom},${gradientTo})` }}
                    />
                </div>
            )}
        </div>
    );
}

/** Section header */
function SectionHdr({ icon, title, badge }: { icon: React.ReactNode; title: string; badge?: string | number }) {
    return (
        <div className="adm-section-hdr">
            <div className="adm-section-hdr-icon">{icon}</div>
            <h2 className="adm-section-title">{title}</h2>
            {badge !== undefined && <span className="adm-section-badge">{badge}</span>}
        </div>
    );
}

/** Horizontal bar chart (habits by category) */
function CategoryChart({ data }: { data: { _id: string; count: number }[] }) {
    const max = Math.max(...data.map(d => d.count), 1);
    return (
        <div className="flex flex-col gap-2.5">
            {data.map((cat, i) => (
                <div key={cat._id} className="flex items-center gap-3">
                    <span className="adm-cat-bar-label">{cat._id || 'Other'}</span>
                    <div className="adm-cat-bar-track">
                        <div
                            className="adm-cat-bar-fill"
                            style={{ width: `${(cat.count / max) * 100}%`, background: CAT_GRADIENTS[i % CAT_GRADIENTS.length] }}
                        >
                            {cat.count > 1 && <span className="adm-cat-bar-count">{cat.count}</span>}
                        </div>
                    </div>
                    <span className="adm-cat-val">{cat.count}</span>
                </div>
            ))}
        </div>
    );
}

/** System health indicator */
function HealthRow({ icon, label, status, detail, iconBg }: {
    icon: React.ReactNode; label: string; status: 'Online' | 'Healthy' | 'Error'; detail?: string; iconBg: string;
}) {
    const pillCls = status === 'Online' ? 'adm-health-pill--online' : status === 'Healthy' ? 'adm-health-pill--healthy' : 'adm-health-pill--error';
    return (
        <div className="adm-health-row">
            <div className="adm-health-icon" style={{ background: iconBg, boxShadow: `0 0 10px ${iconBg}55` }}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <p className="adm-health-label">{label}</p>
                {detail && <p className="adm-health-detail">{detail}</p>}
            </div>
            <span className={`adm-health-pill ${pillCls}`}>{status}</span>
        </div>
    );
}

/** Edit user modal — fully themed with adm-* */
function EditUserModal({ form, onChange, onSave, onClose }: {
    form: Partial<User>;
    onChange: (u: Partial<User>) => void;
    onSave: () => void;
    onClose: () => void;
}) {
    return (
        <div className="adm-modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="adm-modal-card" role="dialog" aria-modal="true">
                {/* Header */}
                <div className="adm-modal-header">
                    <div>
                        <h3 className="adm-modal-title">Edit User</h3>
                        <p className="adm-modal-sub">{form.email}</p>
                    </div>
                    <button id="adm-modal-close" className="adm-act-btn" onClick={onClose} aria-label="Close">
                        <X className="w-3.5 h-3.5" style={{ color: 'var(--adm-text-muted)' }} />
                    </button>
                </div>

                {/* Body */}
                <div className="adm-modal-body">
                    <div>
                        <label className="adm-modal-label">Username</label>
                        <input className="adm-modal-input" type="text" value={form.username ?? ''}
                            onChange={e => onChange({ ...form, username: e.target.value })} />
                    </div>
                    <div>
                        <label className="adm-modal-label">Email Address</label>
                        <input className="adm-modal-input" type="email" value={form.email ?? ''}
                            onChange={e => onChange({ ...form, email: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="adm-modal-label">Level</label>
                            <input className="adm-modal-input" type="number" value={form.level ?? 0}
                                onChange={e => onChange({ ...form, level: parseInt(e.target.value) || 0 })} />
                        </div>
                        <div>
                            <label className="adm-modal-label">Total XP</label>
                            <input className="adm-modal-input" type="number" value={form.totalXP ?? 0}
                                onChange={e => onChange({ ...form, totalXP: parseInt(e.target.value) || 0 })} />
                        </div>
                    </div>
                    <div>
                        <label className="adm-modal-label">Role</label>
                        <select className="adm-modal-input"
                            value={form.role ?? 'user'}
                            onChange={e => onChange({ ...form, role: e.target.value as 'user' | 'admin' })}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>

                {/* Footer */}
                <div className="adm-modal-footer">
                    <button id="adm-modal-cancel" className="adm-modal-cancel" onClick={onClose}>Cancel</button>
                    <button id="adm-modal-save" className="adm-modal-save" onClick={onSave}>
                        <Save className="w-3.5 h-3.5" /> Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────
   Main Page
─────────────────────────────────────────────────*/
export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    useTheme(); // inside ThemeProvider — data-theme on <html> drives all adm-* tokens

    const [stats, setStats] = useState<PlatformStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState<Partial<User>>({});
    const [isExporting, setIsExporting] = useState<string | null>(null);

    useEffect(() => {
        if (user?.role !== 'admin') { navigate('/dashboard'); return; }
        fetchAdminData();
    }, [user, navigate]);

    const fetchAdminData = useCallback(async (silent = false) => {
        if (!silent) setPageLoading(true); else setRefreshing(true);
        try {
            const [statsRes, usersRes] = await Promise.all([
                api.get<PlatformStats>('/admin/stats'),
                api.get<User[]>('/admin/users'),
            ]);
            setStats(statsRes.data);
            setUsers(usersRes.data);
        } catch (err) {
            console.error('Failed to fetch admin data:', err);
        } finally {
            setPageLoading(false);
            setRefreshing(false);
        }
    }, []);

    const handleEditUser = useCallback((u: User) => { setEditForm({ ...u }); setIsEditModalOpen(true); }, []);

    const handleUpdateUser = useCallback(async () => {
        if (!editForm._id) return;
        try {
            const res = await api.put<User>(`/admin/users/${editForm._id}`, editForm);
            setUsers(prev => prev.map(u => u._id === editForm._id ? res.data : u));
            setIsEditModalOpen(false);
        } catch (err) {
            console.error('Failed to update user:', err);
            alert('Failed to update user details.');
        }
    }, [editForm]);

    const handleExport = useCallback(async (u: User, format: 'pdf' | 'csv') => {
        setIsExporting(u._id + format);
        try {
            const res = await api.get(`/admin/users/${u._id}/activity`);
            const { habits, allLogs } = res.data;
            if (format === 'pdf') generateFullUserPDFReport(u, habits, allLogs);
            else generateFullUserCSVExport(u, habits, allLogs);
        } catch (err) {
            console.error('Failed to export:', err);
            alert('Failed to fetch user data for export.');
        } finally {
            setIsExporting(null);
        }
    }, []);

    const handleDeleteUser = useCallback(async (userId: string) => {
        if (!window.confirm('Delete this user and all their data? This cannot be undone.')) return;
        try {
            await api.delete(`/admin/users/${userId}`);
            setUsers(prev => prev.filter(u => u._id !== userId));
        } catch (err) {
            console.error('Failed to delete user:', err);
            alert('Failed to delete user.');
        }
    }, []);

    const filteredUsers = useMemo(() =>
        users.filter(u =>
            u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase())
        ), [users, searchTerm]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
    const pagedUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    useEffect(() => { setCurrentPage(1); }, [searchTerm]);

    /* ── Loading state ── */
    if (pageLoading) {
        return (
            <div className="adm-loading">
                <div className="flex flex-col items-center gap-4">
                    <div className="adm-loading-icon">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--adm-text-muted)' }}>
                        Loading admin panel…
                    </p>
                </div>
            </div>
        );
    }

    if (!stats) return null;

    const completionPct = Math.round(Number(stats.completionRate));
    const activeUserPct = stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0;

    return (
        <div className="adm-root">

            {/* ══ TOP BAR ══ */}
            <header className="adm-topbar">
                <div className="adm-topbar-inner">

                    {/* Left: back + branding */}
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            id="adm-back"
                            className="adm-back-btn"
                            onClick={() => navigate('/dashboard')}
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Dashboard</span>
                        </button>

                        <div className="w-px h-5 hidden sm:block" style={{ background: 'var(--adm-divider)' }} />

                        <div className="hidden sm:flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#ef4444,#f97316)' }}>
                                <Shield className="w-3.5 h-3.5 text-white" />
                            </div>
                            <div>
                                <p className="adm-branding-title">Admin Panel</p>
                                <p className="adm-branding-sub">Platform Management</p>
                            </div>
                        </div>
                    </div>

                    {/* Centre: search */}
                    <div className="adm-search-wrap">
                        <Search className="adm-search-icon w-3.5 h-3.5" />
                        <input
                            id="adm-search"
                            type="text"
                            className="adm-search-input"
                            placeholder="Search users…"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Right: actions + toggle */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                            id="adm-refresh"
                            className="adm-icon-btn"
                            onClick={() => fetchAdminData(true)}
                            title="Refresh"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                        </button>
                        <button id="adm-notif" className="adm-icon-btn" title="Notifications">
                            <Bell className="w-3.5 h-3.5" />
                            <span className="adm-notif-dot" />
                        </button>

                        <div className="w-px h-5 hidden sm:block" style={{ background: 'var(--adm-divider)' }} />

                        <div className="adm-profile-chip hidden sm:flex">
                            <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#ef4444,#f97316)' }}>
                                <Crown className="w-3 h-3 text-white" />
                            </div>
                            <span className="adm-profile-chip-name">{user?.username}</span>
                        </div>
                        <ThemeToggle />
                    </div>
                </div>
            </header>

            {/* ══ PAGE BODY ══ */}
            <div className="adm-body">

                {/* Page title row */}
                <div className="flex items-end justify-between mb-6">
                    <div>
                        <h1 className="adm-page-title">Admin Dashboard</h1>
                        <p className="adm-page-sub">Platform insights &amp; system management</p>
                    </div>
                    <p className="adm-last-update hidden sm:block">
                        Last updated: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>

                {/* ── KPI Row ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                    <StatCard
                        icon={<Users className="w-5 h-5 text-white" />}
                        label="Total Users"
                        value={stats.totalUsers}
                        sub={`${stats.newUsers} new this week`}
                        growth={`+${stats.newUsers}`}
                        gradientFrom="#3b82f6" gradientTo="#06b6d4"
                        barPct={activeUserPct}
                    />
                    <StatCard
                        icon={<Activity className="w-5 h-5 text-white" />}
                        label="Active Habits"
                        value={stats.totalHabits}
                        sub="across all users"
                        gradientFrom="#8b5cf6" gradientTo="#ec4899"
                        barPct={Math.min(100, Math.round((stats.totalHabits / Math.max(stats.totalUsers, 1)) * 10))}
                    />
                    <StatCard
                        icon={<TrendingUp className="w-5 h-5 text-white" />}
                        label="Completion Rate"
                        value={`${stats.completionRate}%`}
                        sub={`${stats.completedLogs} / ${stats.totalLogs} logs`}
                        gradientFrom="#10b981" gradientTo="#34d399"
                        barPct={completionPct}
                    />
                    <StatCard
                        icon={<UserCheck className="w-5 h-5 text-white" />}
                        label="Active Users"
                        value={stats.activeUsers}
                        sub="in the last 7 days"
                        gradientFrom="#f59e0b" gradientTo="#ef4444"
                        barPct={activeUserPct}
                    />
                </div>

                {/* ── Main 2-col grid ── */}
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6">

                    {/* ── LEFT col ── */}
                    <div className="space-y-6">

                        {/* User Management table */}
                        <div className="adm-card">
                            {/* Card header */}
                            <div className="adm-card-pad" style={{ borderBottom: '1px solid var(--adm-divider)' }}>
                                <div className="flex items-center justify-between gap-4">
                                    <SectionHdr
                                        icon={<Users className="w-3.5 h-3.5" style={{ color: '#60a5fa' }} />}
                                        title="User Management"
                                        badge={filteredUsers.length}
                                    />
                                    <div className="adm-search-wrap" style={{ maxWidth: '16rem' }}>
                                        <Search className="adm-search-icon w-3.5 h-3.5" />
                                        <input
                                            id="adm-table-search"
                                            type="text"
                                            className="adm-search-input"
                                            placeholder="Filter users…"
                                            value={searchTerm}
                                            onChange={e => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Table */}
                            <div className="adm-table-wrap">
                                <table className="adm-table">
                                    <thead>
                                        <tr>
                                            <th className="adm-th">User</th>
                                            <th className="adm-th hidden md:table-cell">Email</th>
                                            <th className="adm-th">Role</th>
                                            <th className="adm-th hidden sm:table-cell">Level / XP</th>
                                            <th className="adm-th hidden lg:table-cell">Joined</th>
                                            <th className="adm-th text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pagedUsers.length > 0 ? pagedUsers.map(u => (
                                            <tr key={u._id} className="adm-tr">
                                                {/* User */}
                                                <td className="adm-td">
                                                    <div className="flex items-center gap-2.5">
                                                        <div
                                                            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                                            style={{ background: u.role === 'admin' ? 'linear-gradient(135deg,#ef4444,#f97316)' : 'linear-gradient(135deg,#3b82f6,#6366f1)' }}
                                                        >
                                                            {u.username.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="adm-td-user-name">{u.username}</span>
                                                    </div>
                                                </td>
                                                {/* Email */}
                                                <td className="adm-td adm-td-email hidden md:table-cell">{u.email}</td>
                                                {/* Role pill */}
                                                <td className="adm-td">
                                                    <span className={`adm-role-pill ${u.role === 'admin' ? 'adm-role-pill--admin' : 'adm-role-pill--user'}`}>
                                                        {u.role === 'admin' ? <Crown className="w-2.5 h-2.5" /> : <UserIcon className="w-2.5 h-2.5" />}
                                                        {u.role === 'admin' ? 'Admin' : 'User'}
                                                    </span>
                                                </td>
                                                {/* Level / XP */}
                                                <td className="adm-td hidden sm:table-cell">
                                                    <span className="adm-level-badge">Lv.{u.level}</span>
                                                    <span className="adm-xp-text">{u.totalXP} XP</span>
                                                </td>
                                                {/* Joined */}
                                                <td className="adm-td adm-td-date hidden lg:table-cell">
                                                    {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                                {/* Actions */}
                                                <td className="adm-td">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button id={`adm-edit-${u._id}`} className="adm-act-btn" title="Edit" onClick={() => handleEditUser(u)}>
                                                            <Edit2 className="w-3.5 h-3.5" style={{ color: '#60a5fa' }} />
                                                        </button>
                                                        <button id={`adm-pdf-${u._id}`} className="adm-act-btn" title="Export PDF"
                                                            onClick={() => handleExport(u, 'pdf')} disabled={isExporting !== null}>
                                                            <FileType className="w-3.5 h-3.5" style={{ color: '#c084fc' }} />
                                                        </button>
                                                        <button id={`adm-csv-${u._id}`} className="adm-act-btn" title="Export CSV"
                                                            onClick={() => handleExport(u, 'csv')} disabled={isExporting !== null}>
                                                            <Download className="w-3.5 h-3.5" style={{ color: '#34d399' }} />
                                                        </button>
                                                        <button id={`adm-del-${u._id}`} className="adm-act-btn" title="Delete"
                                                            onClick={() => handleDeleteUser(u._id)}>
                                                            <Trash2 className="w-3.5 h-3.5" style={{ color: '#f87171' }} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={6} className="adm-td text-center py-12" style={{ color: 'var(--adm-text-muted)', fontSize: '0.8125rem' }}>
                                                    No users match your search.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="adm-pagination">
                                <p className="adm-page-info">
                                    {filteredUsers.length === 0
                                        ? 'No users found'
                                        : <><strong>{(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredUsers.length)}</strong> of <strong>{filteredUsers.length}</strong> users</>
                                    }
                                </p>
                                <div className="flex items-center gap-1">
                                    <button id="adm-prev" className="adm-pager-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                                        <ChevronLeft className="w-3.5 h-3.5" />
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                                        .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                                        .map((p, idx, arr) => (
                                            <>
                                                {idx > 0 && arr[idx - 1] !== p - 1 && (
                                                    <span key={`ellipsis-${p}`} style={{ fontSize: '0.6875rem', color: 'var(--adm-text-muted)', padding: '0 2px' }}>…</span>
                                                )}
                                                <button
                                                    key={p}
                                                    id={`adm-page-${p}`}
                                                    className={`adm-pager-btn ${p === currentPage ? 'adm-pager-btn--active' : ''}`}
                                                    onClick={() => setCurrentPage(p)}
                                                >
                                                    {p}
                                                </button>
                                            </>
                                        ))}
                                    <button id="adm-next" className="adm-pager-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Habits by Category */}
                        <div className="adm-card adm-card-pad">
                            <SectionHdr
                                icon={<BarChart3 className="w-3.5 h-3.5" style={{ color: '#c084fc' }} />}
                                title="Habits by Category"
                                badge={stats.habitsByCategory.length}
                            />
                            {stats.habitsByCategory.length > 0
                                ? <CategoryChart data={stats.habitsByCategory} />
                                : <p style={{ fontSize: '0.8125rem', color: 'var(--adm-text-muted)', textAlign: 'center', padding: '1.5rem 0' }}>No category data yet.</p>
                            }
                        </div>
                    </div>

                    {/* ── RIGHT col ── */}
                    <div className="space-y-6">

                        {/* Platform Summary */}
                        <div className="adm-card adm-card-pad">
                            <SectionHdr icon={<Activity className="w-3.5 h-3.5" style={{ color: '#34d399' }} />} title="Platform Summary" />
                            {[
                                { label: 'Total Log Entries', value: stats.totalLogs, icon: '📋' },
                                { label: 'Completed Logs', value: stats.completedLogs, icon: '✅' },
                                { label: 'Habit Categories', value: stats.habitsByCategory.length, icon: '🗂️' },
                                { label: 'Users This Week', value: stats.newUsers, icon: '🆕' },
                            ].map(row => (
                                <div key={row.label} className="adm-summary-row">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base leading-none">{row.icon}</span>
                                        <span className="adm-summary-label">{row.label}</span>
                                    </div>
                                    <span className="adm-summary-val">{row.value.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>

                        {/* System Health */}
                        <div className="adm-card adm-card-pad">
                            <SectionHdr icon={<Server className="w-3.5 h-3.5" style={{ color: '#34d399' }} />} title="System Health" />
                            <HealthRow icon={<Server className="w-3.5 h-3.5 text-white" />} label="API Server" status="Online" detail="All endpoints responding" iconBg="#10b981" />
                            <HealthRow icon={<Database className="w-3.5 h-3.5 text-white" />} label="MongoDB" status="Healthy" detail="Connection pool nominal" iconBg="#3b82f6" />
                            <HealthRow icon={<Cpu className="w-3.5 h-3.5 text-white" />} label="Server Load" status="Healthy" detail="CPU & memory within limits" iconBg="#6366f1" />
                            <HealthRow icon={<CheckCircle2 className="w-3.5 h-3.5 text-white" />} label="Auth Service" status="Online" detail="JWT issuing normally" iconBg="#0d9488" />
                            <HealthRow icon={<AlertCircle className="w-3.5 h-3.5 text-white" />} label="Error Rate" status="Healthy" detail="< 0.1% last hour" iconBg="#10b981" />
                        </div>

                        {/* Top Users by XP */}
                        <div className="adm-card adm-card-pad">
                            <SectionHdr icon={<TrendingUp className="w-3.5 h-3.5" style={{ color: '#fbbf24' }} />} title="Top Users by XP" />
                            <div className="flex flex-col gap-3">
                                {(() => {
                                    const maxXP = users.reduce((m, u) => Math.max(m, u.totalXP), 1);
                                    const rankColors = ['#f59e0b', '#94a3b8', '#92400e', 'var(--adm-text-faint)', 'var(--adm-text-faint)'];
                                    return [...users].sort((a, b) => b.totalXP - a.totalXP).slice(0, 5).map((u, i) => (
                                        <div key={u._id} className="flex items-center gap-3">
                                            <span className="adm-lb-rank" style={{ color: rankColors[i] }}>#{i + 1}</span>
                                            <div
                                                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                                                style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)' }}
                                            >
                                                {u.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="adm-lb-name truncate">{u.username}</span>
                                                    <span className="adm-lb-xp">{u.totalXP} XP</span>
                                                </div>
                                                <div className="adm-bar-track">
                                                    <div
                                                        className="adm-bar-fill"
                                                        style={{ width: `${(u.totalXP / maxXP) * 100}%`, background: 'linear-gradient(90deg,#f59e0b,#f97316)' }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ));
                                })()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Edit User Modal ── */}
            {isEditModalOpen && (
                <EditUserModal
                    form={editForm}
                    onChange={setEditForm}
                    onSave={handleUpdateUser}
                    onClose={() => setIsEditModalOpen(false)}
                />
            )}
        </div>
    );
}
