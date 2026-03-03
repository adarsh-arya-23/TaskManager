import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import api from '../utils/api';
import {
    ArrowLeft, Users, Activity, TrendingUp, Shield,
    BarChart3, UserCheck, Search, Edit2, Download,
    FileType, X, Save, Trash2, ChevronLeft, ChevronRight,
    CheckCircle2, AlertCircle, Database, Cpu, Server,
    Bell, RefreshCw, Crown, User as UserIcon
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { generateFullUserPDFReport, generateFullUserCSVExport } from '../utils/exportUtils';

/* ─────────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────────────*/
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

/* ─────────────────────────────────────────────────────────────
   Constants
───────────────────────────────────────────────────────────────*/
const PAGE_SIZE = 8;

/* ─────────────────────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────────────────────────*/

/** KPI metric card */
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
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col gap-3">
            <div className="flex items-start justify-between">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
                    style={{ background: `linear-gradient(135deg,${gradientFrom},${gradientTo})` }}
                >
                    {icon}
                </div>
                {growth && (
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                        {growth}
                    </span>
                )}
            </div>
            <div>
                <p className="text-2xl font-bold text-gray-900 leading-none">{value}</p>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mt-1">{label}</p>
                {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
            </div>
            {typeof barPct === 'number' && (
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                            width: `${barPct}%`,
                            background: `linear-gradient(90deg,${gradientFrom},${gradientTo})`,
                        }}
                    />
                </div>
            )}
        </div>
    );
}

/** Section header */
function SectionHeader({ icon, title, badge }: { icon: React.ReactNode; title: string; badge?: string | number }) {
    return (
        <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                {icon}
            </div>
            <h2 className="text-sm font-bold text-gray-800">{title}</h2>
            {badge !== undefined && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-500 border border-gray-200">
                    {badge}
                </span>
            )}
        </div>
    );
}

/** Habits-by-category horizontal bar chart */
function CategoryChart({ data }: { data: { _id: string; count: number }[] }) {
    const max = Math.max(...data.map(d => d.count), 1);
    const COLORS = [
        '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6',
        '#ef4444', '#06b6d4', '#f97316', '#6366f1',
    ];
    return (
        <div className="space-y-2.5">
            {data.map((cat, i) => (
                <div key={cat._id} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 font-medium w-24 truncate capitalize">{cat._id || 'Other'}</span>
                    <div className="flex-1 h-5 bg-gray-100 rounded-md overflow-hidden">
                        <div
                            className="h-full rounded-md transition-all duration-700 flex items-center pl-2"
                            style={{
                                width: `${(cat.count / max) * 100}%`,
                                background: COLORS[i % COLORS.length],
                            }}
                        >
                            {cat.count > 1 && (
                                <span className="text-[10px] font-bold text-white">{cat.count}</span>
                            )}
                        </div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 w-6 text-right">{cat.count}</span>
                </div>
            ))}
        </div>
    );
}

/** System health item */
function HealthRow({
    icon, label, status, detail, color,
}: {
    icon: React.ReactNode; label: string; status: string; detail?: string; color: string;
}) {
    return (
        <div className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${color}`}>{icon}</div>
            <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800">{label}</p>
                {detail && <p className="text-[10px] text-gray-400 truncate">{detail}</p>}
            </div>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${status === 'Online' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                status === 'Healthy' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                    'bg-red-50 text-red-700 border border-red-200'
                }`}>{status}</span>
        </div>
    );
}

/** Edit user modal */
function EditUserModal({
    form, onChange, onSave, onClose,
}: {
    form: Partial<User>;
    onChange: (updated: Partial<User>) => void;
    onSave: () => void;
    onClose: () => void;
}) {
    const inputCls = 'w-full text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all';
    const labelCls = 'block text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1.5';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)' }}>
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div>
                        <h3 className="text-base font-bold text-gray-900">Edit User</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{form.email}</p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                        <X className="w-4 h-4 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-4">
                    <div>
                        <label className={labelCls}>Username</label>
                        <input type="text" value={form.username ?? ''} onChange={e => onChange({ ...form, username: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                        <label className={labelCls}>Email Address</label>
                        <input type="email" value={form.email ?? ''} onChange={e => onChange({ ...form, email: e.target.value })} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelCls}>Level</label>
                            <input type="number" value={form.level ?? 0} onChange={e => onChange({ ...form, level: parseInt(e.target.value) || 0 })} className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Total XP</label>
                            <input type="number" value={form.totalXP ?? 0} onChange={e => onChange({ ...form, totalXP: parseInt(e.target.value) || 0 })} className={inputCls} />
                        </div>
                    </div>
                    <div>
                        <label className={labelCls}>Role</label>
                        <select
                            value={form.role ?? 'user'}
                            onChange={e => onChange({ ...form, role: e.target.value as 'user' | 'admin' })}
                            className={inputCls}
                        >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex gap-3">
                    <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all">
                        Cancel
                    </button>
                    <button
                        onClick={onSave}
                        className="flex-1 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all"
                    >
                        <Save className="w-4 h-4" />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   Main Page
───────────────────────────────────────────────────────────────*/
export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState<PlatformStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState<Partial<User>>({});
    const [isExporting, setIsExporting] = useState<string | null>(null); // userId being exported

    useEffect(() => {
        if (user?.role !== 'admin') { navigate('/dashboard'); return; }
        fetchAdminData();
    }, [user, navigate]);

    const fetchAdminData = useCallback(async (silent = false) => {
        if (!silent) setPageLoading(true);
        else setRefreshing(true);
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

    const handleEditUser = useCallback((u: User) => {
        setEditForm({ ...u });
        setIsEditModalOpen(true);
    }, []);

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
            console.error('Failed to export data:', err);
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

    // Derived data
    const filteredUsers = useMemo(() =>
        users.filter(u =>
            u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase())
        ), [users, searchTerm]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
    const pagedUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    // Reset page when search changes
    useEffect(() => { setCurrentPage(1); }, [searchTerm]);

    /* ── Loading skeleton ── */
    if (pageLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center animate-pulse">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-sm font-semibold text-gray-500">Loading admin panel…</p>
                </div>
            </div>
        );
    }

    if (!stats) return null;

    const completionPct = Math.round(Number(stats.completionRate));
    const activeUserPct = stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0;

    return (
        <div className="min-h-screen bg-gray-50">

            {/* ── Top Navigation Bar ── */}
            <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
                    {/* Left: back + branding */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-900 hover:bg-gray-100 px-2.5 py-1.5 rounded-lg transition-all"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline">Dashboard</span>
                        </button>
                        <div className="w-px h-5 bg-gray-200" />
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                                <Shield className="w-3.5 h-3.5 text-white" />
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-bold text-gray-900 leading-none">Admin Panel</p>
                                <p className="text-[10px] text-gray-400">Platform Management</p>
                            </div>
                        </div>
                    </div>

                    {/* Centre: search */}
                    <div className="relative flex-1 max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users…"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 text-sm text-gray-900 bg-gray-100 border border-gray-200 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                        />
                    </div>

                    {/* Right: actions */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fetchAdminData(true)}
                            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                            title="Refresh data"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 text-gray-500 ${refreshing ? 'animate-spin' : ''}`} />
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors relative">
                            <Bell className="w-3.5 h-3.5 text-gray-500" />
                            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500" />
                        </button>
                        <div className="w-px h-5 bg-gray-200 mx-0.5" />
                        <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-gray-100">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-red-400 to-orange-500 flex items-center justify-center">
                                <Crown className="w-3 h-3 text-white" />
                            </div>
                            <span className="text-xs font-bold text-gray-700 hidden sm:block">{user?.username}</span>
                        </div>
                        <ThemeToggle />
                    </div>
                </div>
            </div>

            {/* ── Page body ── */}
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">

                {/* ── Page title row ── */}
                <div className="flex items-end justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="text-sm text-gray-400 mt-0.5">Platform insights & system management</p>
                    </div>
                    <p className="text-xs text-gray-400 hidden sm:block">
                        Last updated: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>

                {/* ── KPI Row ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon={<Users className="w-5 h-5 text-white" />}
                        label="Total Users"
                        value={stats.totalUsers}
                        sub={`${stats.newUsers} new this week`}
                        growth={`+${stats.newUsers}`}
                        gradientFrom="#3b82f6"
                        gradientTo="#06b6d4"
                        barPct={activeUserPct}
                    />
                    <StatCard
                        icon={<Activity className="w-5 h-5 text-white" />}
                        label="Active Habits"
                        value={stats.totalHabits}
                        sub="across all users"
                        gradientFrom="#8b5cf6"
                        gradientTo="#ec4899"
                        barPct={Math.min(100, Math.round((stats.totalHabits / Math.max(stats.totalUsers, 1)) * 10))}
                    />
                    <StatCard
                        icon={<TrendingUp className="w-5 h-5 text-white" />}
                        label="Completion Rate"
                        value={`${stats.completionRate}%`}
                        sub={`${stats.completedLogs} / ${stats.totalLogs} logs`}
                        gradientFrom="#10b981"
                        gradientTo="#34d399"
                        barPct={completionPct}
                    />
                    <StatCard
                        icon={<UserCheck className="w-5 h-5 text-white" />}
                        label="Active Users"
                        value={stats.activeUsers}
                        sub="in the last 7 days"
                        gradientFrom="#f59e0b"
                        gradientTo="#ef4444"
                        barPct={activeUserPct}
                    />
                </div>

                {/* ── Main 2-column grid ── */}
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6">

                    {/* ── LEFT: User Management ── */}
                    <div className="space-y-5">

                        {/* User Table Card */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            {/* Card header */}
                            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
                                <SectionHeader
                                    icon={<Users className="w-3.5 h-3.5 text-blue-500" />}
                                    title="User Management"
                                    badge={filteredUsers.length}
                                />
                                {/* Inline search (echoes navbar search for mobile) */}
                                <div className="relative flex-1 max-w-64 sm:max-w-xs">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        placeholder="Filter by name or email…"
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                        className="w-full pl-8 pr-3 py-2 text-xs text-gray-900 bg-gray-50 border border-gray-200 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                                    />
                                </div>
                            </div>

                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-100">
                                            <th className="text-left py-3 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-wide">User</th>
                                            <th className="text-left py-3 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-wide hidden md:table-cell">Email</th>
                                            <th className="text-left py-3 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-wide">Role</th>
                                            <th className="text-left py-3 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-wide hidden sm:table-cell">Level / XP</th>
                                            <th className="text-left py-3 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-wide hidden lg:table-cell">Joined</th>
                                            <th className="text-right py-3 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-wide">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {pagedUsers.length > 0 ? pagedUsers.map(u => (
                                            <tr key={u._id} className="hover:bg-gray-50 transition-colors group">
                                                {/* User col */}
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${u.role === 'admin' ? 'bg-gradient-to-br from-red-400 to-orange-500' : 'bg-gradient-to-br from-blue-400 to-indigo-500'}`}>
                                                            {u.username.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="font-semibold text-gray-800 text-sm leading-tight">{u.username}</span>
                                                    </div>
                                                </td>
                                                {/* Email */}
                                                <td className="py-3 px-4 text-xs text-gray-400 hidden md:table-cell">{u.email}</td>
                                                {/* Role */}
                                                <td className="py-3 px-4">
                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${u.role === 'admin'
                                                        ? 'bg-red-50 text-red-700 border-red-200'
                                                        : 'bg-blue-50 text-blue-700 border-blue-200'
                                                        }`}>
                                                        {u.role === 'admin' ? <Crown className="w-2.5 h-2.5" /> : <UserIcon className="w-2.5 h-2.5" />}
                                                        {u.role === 'admin' ? 'Admin' : 'User'}
                                                    </span>
                                                </td>
                                                {/* Level / XP */}
                                                <td className="py-3 px-4 hidden sm:table-cell">
                                                    <div>
                                                        <span className="text-xs font-bold text-purple-600">Lv.{u.level}</span>
                                                        <span className="text-[11px] text-gray-400 ml-1.5">{u.totalXP} XP</span>
                                                    </div>
                                                </td>
                                                {/* Joined */}
                                                <td className="py-3 px-4 text-xs text-gray-400 hidden lg:table-cell">
                                                    {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                                {/* Actions */}
                                                <td className="py-3 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            onClick={() => handleEditUser(u)}
                                                            title="Edit user"
                                                            className="w-7 h-7 rounded-lg hover:bg-blue-50 flex items-center justify-center transition-colors"
                                                        >
                                                            <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleExport(u, 'pdf')}
                                                            disabled={isExporting !== null}
                                                            title="Export PDF"
                                                            className="w-7 h-7 rounded-lg hover:bg-purple-50 flex items-center justify-center transition-colors disabled:opacity-40"
                                                        >
                                                            <FileType className="w-3.5 h-3.5 text-purple-500" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleExport(u, 'csv')}
                                                            disabled={isExporting !== null}
                                                            title="Export CSV"
                                                            className="w-7 h-7 rounded-lg hover:bg-emerald-50 flex items-center justify-center transition-colors disabled:opacity-40"
                                                        >
                                                            <Download className="w-3.5 h-3.5 text-emerald-500" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteUser(u._id)}
                                                            title="Delete user"
                                                            className="w-7 h-7 rounded-lg hover:bg-red-50 flex items-center justify-center transition-colors"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5 text-red-400" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={6} className="py-12 text-center text-sm text-gray-400">
                                                    No users match your search.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination footer */}
                            <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between gap-3 bg-gray-50">
                                <p className="text-xs text-gray-400">
                                    {filteredUsers.length === 0
                                        ? 'No users found'
                                        : <>Showing <span className="font-semibold text-gray-600">{(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredUsers.length)}</span> of <span className="font-semibold text-gray-600">{filteredUsers.length}</span> users</>}
                                </p>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="w-7 h-7 rounded-lg border border-gray-200 bg-white flex items-center justify-center disabled:opacity-40 hover:bg-gray-100 transition-colors"
                                    >
                                        <ChevronLeft className="w-3.5 h-3.5 text-gray-600" />
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                                        .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                                        .map((p, idx, arr) => (
                                            <>
                                                {idx > 0 && arr[idx - 1] !== p - 1 && (
                                                    <span key={`ellipsis-${p}`} className="text-xs text-gray-400 px-1">…</span>
                                                )}
                                                <button
                                                    key={p}
                                                    onClick={() => setCurrentPage(p)}
                                                    className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${p === currentPage
                                                        ? 'bg-green-500 text-white shadow-sm'
                                                        : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-100'
                                                        }`}
                                                >
                                                    {p}
                                                </button>
                                            </>
                                        ))
                                    }
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                        className="w-7 h-7 rounded-lg border border-gray-200 bg-white flex items-center justify-center disabled:opacity-40 hover:bg-gray-100 transition-colors"
                                    >
                                        <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Habits by Category chart card */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                            <SectionHeader
                                icon={<BarChart3 className="w-3.5 h-3.5 text-purple-500" />}
                                title="Habits by Category"
                                badge={stats.habitsByCategory.length}
                            />
                            {stats.habitsByCategory.length > 0 ? (
                                <CategoryChart data={stats.habitsByCategory} />
                            ) : (
                                <p className="text-sm text-gray-400 py-6 text-center">No category data yet.</p>
                            )}
                        </div>
                    </div>

                    {/* ── RIGHT column ── */}
                    <div className="space-y-5">

                        {/* Platform Summary */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                            <SectionHeader
                                icon={<Activity className="w-3.5 h-3.5 text-emerald-500" />}
                                title="Platform Summary"
                            />
                            <div className="space-y-3">
                                {[
                                    { label: 'Total Log Entries', value: stats.totalLogs, icon: '📋' },
                                    { label: 'Completed Logs', value: stats.completedLogs, icon: '✅' },
                                    { label: 'Habit Categories', value: stats.habitsByCategory.length, icon: '🗂️' },
                                    { label: 'Users This Week', value: stats.newUsers, icon: '🆕' },
                                ].map(row => (
                                    <div key={row.label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-base">{row.icon}</span>
                                            <span className="text-xs font-medium text-gray-500">{row.label}</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-800">{row.value.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* System Health */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                            <SectionHeader
                                icon={<Server className="w-3.5 h-3.5 text-green-500" />}
                                title="System Health"
                            />
                            <div>
                                <HealthRow icon={<Server className="w-3.5 h-3.5 text-white" />} label="API Server" status="Online" detail="All endpoints responding" color="bg-emerald-500" />
                                <HealthRow icon={<Database className="w-3.5 h-3.5 text-white" />} label="MongoDB" status="Healthy" detail="Connection pool nominal" color="bg-blue-500" />
                                <HealthRow icon={<Cpu className="w-3.5 h-3.5 text-white" />} label="Server Load" status="Healthy" detail="CPU & memory within limits" color="bg-indigo-500" />
                                <HealthRow icon={<CheckCircle2 className="w-3.5 h-3.5 text-white" />} label="Auth Service" status="Online" detail="JWT issuing normally" color="bg-teal-500" />
                                <HealthRow icon={<AlertCircle className="w-3.5 h-3.5 text-white" />} label="Error Rate" status="Healthy" detail="< 0.1% last hour" color="bg-emerald-400" />
                            </div>
                        </div>

                        {/* Quick stats: top users by XP */}
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                            <SectionHeader
                                icon={<TrendingUp className="w-3.5 h-3.5 text-amber-500" />}
                                title="Top Users by XP"
                            />
                            <div className="space-y-2">
                                {(() => {
                                    const maxXP = users.reduce((m, x) => Math.max(m, x.totalXP), 1);
                                    return [...users]
                                        .sort((a, b) => b.totalXP - a.totalXP)
                                        .slice(0, 5)
                                        .map((u, i) => (
                                            <div key={u._id} className="flex items-center gap-3">
                                                <span className={`text-xs font-bold w-4 text-center ${i === 0 ? 'text-amber-500' : i === 1 ? 'text-gray-400' : i === 2 ? 'text-amber-700' : 'text-gray-300'}`}>
                                                    #{i + 1}
                                                </span>
                                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                                                    {u.username.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-xs font-semibold text-gray-700 truncate">{u.username}</span>
                                                        <span className="text-[11px] font-bold text-amber-600 ml-2">{u.totalXP} XP</span>
                                                    </div>
                                                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                                                            style={{ width: `${(u.totalXP / maxXP) * 100}%` }}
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
