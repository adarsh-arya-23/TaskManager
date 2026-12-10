import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AlertCircle, ArrowLeft, RefreshCw, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../utils/api';
import { generateFullUserCSVExport, generateFullUserPDFReport } from '../utils/exportUtils';
import '../styles/admin.css';
import AppShell from '../components/layout/AppShell';
import {
    Badge,
    Button,
    ConfirmDialog,
    EmptyState,
    Skeleton,
    ToastItem,
    ToastRegion,
} from '../components/ui';
import {
    ADMIN_PAGE_SIZE,
    AdminUserRecord,
    PlatformStats,
    RecentActivityLog,
    RoleFilter,
} from '../components/admin/adminTypes';
import { AdminHeader } from '../components/admin/AdminHeader';
import { AdminStatsOverview } from '../components/admin/AdminStatsOverview';
import { AdminFilters } from '../components/admin/AdminFilters';
import { AdminUserTable } from '../components/admin/AdminUserTable';
import { AdminCategoryChart } from '../components/admin/AdminCategoryChart';
import { AdminOperationsRail } from '../components/admin/AdminOperationsRail';
import { AdminEditUserModal } from '../components/admin/AdminEditUserModal';
import { AdminRoleDialog } from '../components/admin/AdminRoleDialog';

interface PendingRoleChange {
    mode: 'quick-role' | 'edit-save';
    user: AdminUserRecord;
    nextRole: 'user' | 'admin';
    editPayload?: Partial<AdminUserRecord>;
}

function getApiErrorMessage(err: unknown, fallback: string): string {
    const maybeMsg = (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
    return typeof maybeMsg === 'string' && maybeMsg.trim() ? maybeMsg : fallback;
}

export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    useTheme();

    const [stats, setStats] = useState<PlatformStats | null>(null);
    const [users, setUsers] = useState<AdminUserRecord[]>([]);
    const [recentActivity, setRecentActivity] = useState<RecentActivityLog[]>([]);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

    const [pageLoading, setPageLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
    const [currentPage, setCurrentPage] = useState(1);

    const [editingOriginal, setEditingOriginal] = useState<AdminUserRecord | null>(null);
    const [editForm, setEditForm] = useState<Partial<AdminUserRecord>>({});
    const [savingUser, setSavingUser] = useState(false);

    const [pendingRoleChange, setPendingRoleChange] = useState<PendingRoleChange | null>(null);
    const [changingRole, setChangingRole] = useState(false);

    const [userToDelete, setUserToDelete] = useState<AdminUserRecord | null>(null);
    const [deletingUser, setDeletingUser] = useState(false);

    const [exportingKey, setExportingKey] = useState<string | null>(null);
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

    const fetchAdminData = useCallback(
        async (silent = false) => {
            if (!silent) {
                setPageLoading(true);
            } else {
                setRefreshing(true);
            }
            setLoadError(null);

            try {
                const [statsRes, usersRes, recentRes] = await Promise.all([
                    api.get<PlatformStats>('/admin/stats'),
                    api.get<AdminUserRecord[]>('/admin/users'),
                    api
                        .get<RecentActivityLog[]>('/admin/recent-activity')
                        .catch(() => ({ data: [] as RecentActivityLog[] })),
                ]);
                setStats(statsRes.data);
                setUsers(usersRes.data);
                setRecentActivity(recentRes.data);
                setLastUpdated(new Date());
            } catch (err) {
                console.error('Failed to fetch admin data:', err);
                const message =
                    (err as { response?: { data?: { message?: string } } })?.response?.data
                        ?.message || 'Unable to load platform administration data.';
                if (silent) {
                    pushToast('danger', message);
                } else {
                    setLoadError(message);
                }
            } finally {
                setPageLoading(false);
                setRefreshing(false);
            }
        },
        [pushToast]
    );

    useEffect(() => {
        if (user?.role !== 'admin') {
            navigate('/dashboard');
            return;
        }
        fetchAdminData(false);
    }, [user?.role, navigate, fetchAdminData]);

    const handleOpenEdit = useCallback((u: AdminUserRecord) => {
        setEditingOriginal(u);
        setEditForm({ ...u });
    }, []);

    const handleSubmitEditModal = useCallback(async () => {
        if (!editForm._id || !editingOriginal || savingUser) return;

        const targetRole = editForm.role ?? editingOriginal.role;
        if (targetRole !== editingOriginal.role) {
            setPendingRoleChange({
                mode: 'edit-save',
                user: editingOriginal,
                nextRole: targetRole,
                editPayload: { ...editForm },
            });
            setEditingOriginal(null);
            return;
        }

        setSavingUser(true);
        try {
            const res = await api.put<AdminUserRecord>(`/admin/users/${editForm._id}`, editForm);
            setUsers((prev) => prev.map((u) => (u._id === editForm._id ? res.data : u)));
            setEditingOriginal(null);
            pushToast('success', `Updated account details for ${res.data.username}.`);
        } catch (err) {
            console.error('Failed to update user:', err);
            pushToast('danger', getApiErrorMessage(err, 'Failed to update user details. Please try again.'));
        } finally {
            setSavingUser(false);
        }
    }, [editForm, editingOriginal, savingUser, pushToast]);

    const handleRequestQuickRoleChange = useCallback((u: AdminUserRecord) => {
        setPendingRoleChange({
            mode: 'quick-role',
            user: u,
            nextRole: u.role === 'admin' ? 'user' : 'admin',
        });
    }, []);

    const handleConfirmRoleChange = useCallback(async () => {
        if (!pendingRoleChange || changingRole) return;
        const { mode, user: target, nextRole, editPayload } = pendingRoleChange;

        setChangingRole(true);
        try {
            let updated: AdminUserRecord;
            if (mode === 'edit-save' && editPayload) {
                const res = await api.put<AdminUserRecord>(`/admin/users/${target._id}`, {
                    ...editPayload,
                    role: nextRole,
                });
                updated = res.data;
            } else {
                const res = await api.put<AdminUserRecord>(`/admin/users/${target._id}/role`, {
                    role: nextRole,
                });
                updated = res.data;
            }

            setUsers((prev) => prev.map((u) => (u._id === target._id ? updated : u)));
            setPendingRoleChange(null);
            pushToast(
                'success',
                `Updated ${updated.username}'s role to ${
                    updated.role === 'admin' ? 'Admin' : 'User'
                }.`
            );
        } catch (err) {
            console.error('Failed to update user role:', err);
            pushToast('danger', getApiErrorMessage(err, 'Failed to update user role. Please try again.'));
        } finally {
            setChangingRole(false);
        }
    }, [pendingRoleChange, changingRole, pushToast]);

    const handleExport = useCallback(
        async (u: AdminUserRecord, fmt: 'pdf' | 'csv') => {
            if (exportingKey !== null) return;
            setExportingKey(`${u._id}:${fmt}`);
            try {
                const res = await api.get(`/admin/users/${u._id}/activity`);
                const { habits, allLogs } = res.data;
                if (fmt === 'pdf') {
                    await generateFullUserPDFReport(u, habits, allLogs);
                    pushToast('success', `Downloaded PDF report for ${u.username}.`);
                } else {
                    await generateFullUserCSVExport(u, habits, allLogs);
                    pushToast('success', `Downloaded CSV history for ${u.username}.`);
                }
            } catch (err) {
                console.error('Failed to export user data:', err);
                pushToast(
                    'danger',
                    getApiErrorMessage(err, `Failed to export data for ${u.username}.`)
                );
            } finally {
                setExportingKey(null);
            }
        },
        [exportingKey, pushToast]
    );

    const handleConfirmDelete = useCallback(async () => {
        if (!userToDelete || deletingUser) return;
        const target = userToDelete;
        setDeletingUser(true);
        try {
            await api.delete(`/admin/users/${target._id}`);
            setUsers((prev) => prev.filter((u) => u._id !== target._id));
            setUserToDelete(null);
            pushToast('success', `Deleted "${target.username}" and associated data.`);
            fetchAdminData(true);
        } catch (err) {
            console.error('Failed to delete user:', err);
            pushToast('danger', getApiErrorMessage(err, 'Failed to delete user. Please try again.'));
        } finally {
            setDeletingUser(false);
        }
    }, [userToDelete, deletingUser, pushToast, fetchAdminData]);

    const roleCounts = useMemo(
        () => ({
            all: users.length,
            admin: users.filter((u) => u.role === 'admin').length,
            user: users.filter((u) => u.role !== 'admin').length,
        }),
        [users]
    );

    const filteredUsers = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        return users.filter((u) => {
            const matchesRole =
                roleFilter === 'all' ||
                (roleFilter === 'admin' ? u.role === 'admin' : u.role !== 'admin');
            const matchesQuery =
                !query ||
                u.username.toLowerCase().includes(query) ||
                u.email.toLowerCase().includes(query);
            return matchesRole && matchesQuery;
        });
    }, [users, searchTerm, roleFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ADMIN_PAGE_SIZE));
    const pagedUsers = filteredUsers.slice(
        (currentPage - 1) * ADMIN_PAGE_SIZE,
        currentPage * ADMIN_PAGE_SIZE
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, roleFilter]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const resetFilters = () => {
        setSearchTerm('');
        setRoleFilter('all');
    };

    if (pageLoading) {
        return (
            <AppShell pageLabel="Admin Console">
                <main
                    className="hf-admin-page"
                    id="main-content"
                    aria-busy="true"
                    aria-label="Loading admin console"
                >
                    <div className="hf-admin-header">
                        <div className="flex flex-col gap-2">
                            <Skeleton width={130} height={24} rounded="9999px" />
                            <Skeleton width={220} height={30} />
                            <Skeleton width={300} height={14} />
                        </div>
                        <Skeleton width={104} height={36} rounded="8px" />
                    </div>

                    <div className="hf-admin-kpis">
                        {[0, 1, 2, 3].map((idx) => (
                            <div key={idx} className="hf-admin-kpi-card">
                                <div className="hf-admin-kpi-top">
                                    <Skeleton width={90} height={12} />
                                    <Skeleton width={34} height={34} rounded="10px" />
                                </div>
                                <Skeleton width={76} height={26} />
                            </div>
                        ))}
                    </div>

                    <div className="hf-admin-panel hf-admin-panel-pad">
                        <Skeleton width={180} height={22} className="mb-4" />
                        <div className="flex flex-col gap-3">
                            {[0, 1, 2, 3, 4].map((row) => (
                                <Skeleton key={row} width="100%" height={44} rounded="8px" />
                            ))}
                        </div>
                    </div>
                </main>
            </AppShell>
        );
    }

    if (loadError || !stats) {
        return (
            <AppShell pageLabel="Admin Console">
                <main className="hf-admin-page" id="main-content">
                    <EmptyState
                        icon={<AlertCircle className="w-7 h-7" aria-hidden="true" />}
                        title="Unable to load Admin Console"
                        description={
                            loadError ||
                            'Platform metrics could not be loaded right now. Check authorization and try again.'
                        }
                        action={
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                <Button
                                    variant="secondary"
                                    iconLeft={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
                                    onClick={() => fetchAdminData(false)}
                                >
                                    Retry
                                </Button>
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

    const hasActiveFilter = searchTerm.trim().length > 0 || roleFilter !== 'all';

    return (
        <AppShell pageLabel="Admin Console">
            <MotionConfig reducedMotion="user">
                <main className="hf-admin-page" id="main-content">
                    <AdminHeader
                        adminUsername={user?.username}
                        lastUpdated={lastUpdated}
                        refreshing={refreshing}
                        onRefresh={() => fetchAdminData(true)}
                    />

                    <AdminStatsOverview stats={stats} />

                    <div className="hf-admin-grid">
                        <div className="hf-admin-main-col">
                            {/* User Management Panel */}
                            <section
                                className="hf-admin-panel"
                                aria-labelledby="adm-users-heading"
                            >
                                <div className="hf-admin-sec-head">
                                    <div className="hf-admin-sec-title-row">
                                        <span className="hf-admin-kpi-icon" aria-hidden="true">
                                            <Users className="w-4 h-4" />
                                        </span>
                                        <div>
                                            <h2 id="adm-users-heading" className="hf-admin-sec-title">
                                                User Management
                                            </h2>
                                        </div>
                                        <Badge variant="accent">{filteredUsers.length}</Badge>
                                    </div>
                                </div>

                                <AdminFilters
                                    searchTerm={searchTerm}
                                    roleFilter={roleFilter}
                                    counts={roleCounts}
                                    onSearchChange={setSearchTerm}
                                    onRoleFilterChange={setRoleFilter}
                                    onReset={resetFilters}
                                />

                                <AdminUserTable
                                    users={pagedUsers}
                                    totalFiltered={filteredUsers.length}
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    currentAdminId={user?._id}
                                    exportingKey={exportingKey}
                                    hasActiveFilter={hasActiveFilter}
                                    onPageChange={setCurrentPage}
                                    onEditUser={handleOpenEdit}
                                    onRequestRoleChange={handleRequestQuickRoleChange}
                                    onExport={handleExport}
                                    onRequestDelete={setUserToDelete}
                                    onResetFilters={resetFilters}
                                />
                            </section>

                            <AdminCategoryChart data={stats.habitsByCategory} />
                        </div>

                        <AdminOperationsRail
                            stats={stats}
                            users={users}
                            recentActivity={recentActivity}
                        />
                    </div>
                </main>

                <AdminEditUserModal
                    open={Boolean(editingOriginal)}
                    form={editForm}
                    originalRole={editingOriginal?.role}
                    isSelf={Boolean(editingOriginal && editingOriginal._id === user?._id)}
                    saving={savingUser}
                    onChange={setEditForm}
                    onSubmit={handleSubmitEditModal}
                    onClose={() => setEditingOriginal(null)}
                />

                <AdminRoleDialog
                    targetUser={pendingRoleChange?.user ?? null}
                    nextRole={pendingRoleChange?.nextRole ?? null}
                    isSelf={Boolean(
                        pendingRoleChange && pendingRoleChange.user._id === user?._id
                    )}
                    loading={changingRole}
                    onClose={() => {
                        if (!changingRole) setPendingRoleChange(null);
                    }}
                    onConfirm={handleConfirmRoleChange}
                />

                <ConfirmDialog
                    open={Boolean(userToDelete)}
                    onClose={() => {
                        if (!deletingUser) setUserToDelete(null);
                    }}
                    onConfirm={handleConfirmDelete}
                    title="Delete User Account"
                    description={
                        userToDelete
                            ? userToDelete._id === user?._id
                                ? `Delete your own administrator account ("${userToDelete.username}")? This permanently deletes all habits, logs, and admin privileges immediately.`
                                : `Delete "${userToDelete.username}" (${userToDelete.email})? All habits and daily logs associated with this user will be permanently deleted.`
                            : ''
                    }
                    confirmLabel="Delete User"
                    cancelLabel="Cancel"
                    loading={deletingUser}
                    destructive
                />

                <ToastRegion toasts={toasts} onDismiss={dismissToast} />
            </MotionConfig>
        </AppShell>
    );
}
