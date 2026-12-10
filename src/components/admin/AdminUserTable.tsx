import React, { useState } from 'react';
import { format, parseISO } from 'date-fns';
import {
    ChevronLeft,
    ChevronRight,
    Crown,
    Download,
    Edit2,
    FileType,
    SearchX,
    Shield,
    Trash2,
    User as UserIcon,
} from 'lucide-react';
import { Badge, Button, EmptyState, Tooltip } from '../ui';
import { ADMIN_PAGE_SIZE, AdminUserRecord, getUserInitials } from './adminTypes';

export interface AdminUserTableProps {
    users: AdminUserRecord[];
    totalFiltered: number;
    currentPage: number;
    totalPages: number;
    currentAdminId?: string;
    exportingKey: string | null;
    hasActiveFilter: boolean;
    onPageChange: (page: number) => void;
    onEditUser: (u: AdminUserRecord) => void;
    onRequestRoleChange: (u: AdminUserRecord) => void;
    onExport: (u: AdminUserRecord, fmt: 'pdf' | 'csv') => void;
    onRequestDelete: (u: AdminUserRecord) => void;
    onResetFilters: () => void;
}

function formatJoined(raw?: string): string {
    if (!raw) return '—';
    const iso = parseISO(raw);
    if (!Number.isNaN(iso.getTime())) {
        return format(iso, 'MMM d, yyyy');
    }
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? '—' : format(d, 'MMM d, yyyy');
}

function UserAvatar({ user }: { user: AdminUserRecord }) {
    const [imgFailed, setImgFailed] = useState(false);
    const isAdmin = user.role === 'admin';

    return (
        <span
            className={`hf-admin-avatar ${isAdmin ? 'hf-admin-avatar--admin' : ''}`.trim()}
            aria-hidden="true"
        >
            {user.profilePicture && !imgFailed ? (
                <img
                    src={user.profilePicture}
                    alt=""
                    onError={() => setImgFailed(true)}
                />
            ) : (
                getUserInitials(user.username)
            )}
        </span>
    );
}

/**
 * Responsive user directory rendering a structured table at >= 768px and
 * stacked mobile user cards below 768px, with cleanly keyed pagination.
 */
export const AdminUserTable: React.FC<AdminUserTableProps> = ({
    users,
    totalFiltered,
    currentPage,
    totalPages,
    currentAdminId,
    exportingKey,
    hasActiveFilter,
    onPageChange,
    onEditUser,
    onRequestRoleChange,
    onExport,
    onRequestDelete,
    onResetFilters,
}) => {
    if (users.length === 0) {
        return (
            <div className="p-6">
                <EmptyState
                    icon={<SearchX className="w-6 h-6" aria-hidden="true" />}
                    title={hasActiveFilter ? 'No matching users' : 'No registered users'}
                    description={
                        hasActiveFilter
                            ? 'No user records match the active search query or role filter.'
                            : 'User accounts will appear here once registered.'
                    }
                    action={
                        hasActiveFilter ? (
                            <Button variant="secondary" onClick={onResetFilters}>
                                Reset filters
                            </Button>
                        ) : undefined
                    }
                />
            </div>
        );
    }

    const startIdx = (currentPage - 1) * ADMIN_PAGE_SIZE + 1;
    const endIdx = Math.min(currentPage * ADMIN_PAGE_SIZE, totalFiltered);

    const visiblePages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
        (p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1
    );

    return (
        <>
            {/* Desktop & Tablet Table */}
            <div className="hf-admin-table-wrap">
                <table className="hf-admin-table">
                    <thead>
                        <tr>
                            <th className="hf-admin-th">User</th>
                            <th className="hf-admin-th">Email</th>
                            <th className="hf-admin-th">Role</th>
                            <th className="hf-admin-th">Level / XP</th>
                            <th className="hf-admin-th hidden xl:table-cell">Joined</th>
                            <th className="hf-admin-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => {
                            const isSelf = u._id === currentAdminId;
                            const isAdmin = u.role === 'admin';
                            return (
                                <tr key={u._id} className="hf-admin-tr">
                                    <td className="hf-admin-td">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <UserAvatar user={u} />
                                            <span
                                                className="font-semibold truncate max-w-[140px]"
                                                style={{ color: 'var(--hf-text-primary)' }}
                                            >
                                                {u.username}
                                            </span>
                                            {isSelf && <Badge variant="info">You</Badge>}
                                        </div>
                                    </td>

                                    <td className="hf-admin-td">
                                        <span className="block truncate max-w-[200px]" title={u.email}>
                                            {u.email}
                                        </span>
                                    </td>

                                    <td className="hf-admin-td">
                                        <Badge
                                            variant={isAdmin ? 'accent' : 'neutral'}
                                            icon={
                                                isAdmin ? (
                                                    <Crown className="w-3 h-3" aria-hidden="true" />
                                                ) : (
                                                    <UserIcon className="w-3 h-3" aria-hidden="true" />
                                                )
                                            }
                                        >
                                            {isAdmin ? 'Admin' : 'User'}
                                        </Badge>
                                    </td>

                                    <td className="hf-admin-td whitespace-nowrap">
                                        <span
                                            className="hf-mono font-semibold"
                                            style={{ color: 'var(--hf-accent-text)' }}
                                        >
                                            Lv.{u.level}
                                        </span>
                                        <span
                                            className="hf-mono text-xs ml-2"
                                            style={{ color: 'var(--hf-text-muted)' }}
                                        >
                                            {u.totalXP} XP
                                        </span>
                                    </td>

                                    <td className="hf-admin-td hidden xl:table-cell whitespace-nowrap hf-mono text-xs">
                                        {formatJoined(u.createdAt)}
                                    </td>

                                    <td className="hf-admin-td">
                                        <div className="hf-admin-row-actions">
                                            <Tooltip content="Edit user details">
                                                <button
                                                    id={`adm-edit-${u._id}`}
                                                    type="button"
                                                    className="hf-admin-act-btn"
                                                    aria-label={`Edit ${u.username}`}
                                                    onClick={() => onEditUser(u)}
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                                                </button>
                                            </Tooltip>

                                            <Tooltip
                                                content={
                                                    isSelf && isAdmin
                                                        ? 'Self-demotion is disabled'
                                                        : isAdmin
                                                        ? 'Demote to User role'
                                                        : 'Promote to Admin role'
                                                }
                                            >
                                                <button
                                                    id={`adm-role-${u._id}`}
                                                    type="button"
                                                    className="hf-admin-act-btn"
                                                    aria-label={`Change role for ${u.username}`}
                                                    disabled={isSelf && isAdmin}
                                                    onClick={() => onRequestRoleChange(u)}
                                                >
                                                    <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                                                </button>
                                            </Tooltip>

                                            <Tooltip content="Export full PDF report">
                                                <button
                                                    id={`adm-pdf-${u._id}`}
                                                    type="button"
                                                    className="hf-admin-act-btn"
                                                    aria-label={`Export PDF for ${u.username}`}
                                                    onClick={() => onExport(u, 'pdf')}
                                                    disabled={exportingKey !== null}
                                                >
                                                    <FileType
                                                        className="w-3.5 h-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </Tooltip>

                                            <Tooltip content="Export full CSV history">
                                                <button
                                                    id={`adm-csv-${u._id}`}
                                                    type="button"
                                                    className="hf-admin-act-btn"
                                                    aria-label={`Export CSV for ${u.username}`}
                                                    onClick={() => onExport(u, 'csv')}
                                                    disabled={exportingKey !== null}
                                                >
                                                    <Download
                                                        className="w-3.5 h-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </Tooltip>

                                            <Tooltip
                                                content={
                                                    isSelf
                                                        ? 'Self-deletion is disabled'
                                                        : 'Delete user account'
                                                }
                                            >
                                                <button
                                                    id={`adm-del-${u._id}`}
                                                    type="button"
                                                    className="hf-admin-act-btn hf-admin-act-btn--danger"
                                                    aria-label={`Delete ${u.username}`}
                                                    disabled={isSelf}
                                                    onClick={() => onRequestDelete(u)}
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                                </button>
                                            </Tooltip>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Stacked User Cards (< 768px) */}
            <div className="hf-admin-mobile-list">
                {users.map((u) => {
                    const isSelf = u._id === currentAdminId;
                    const isAdmin = u.role === 'admin';
                    return (
                        <article key={u._id} className="hf-admin-mobile-card" aria-label={u.username}>
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <UserAvatar user={u} />
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span
                                                className="font-semibold text-sm truncate"
                                                style={{ color: 'var(--hf-text-primary)' }}
                                            >
                                                {u.username}
                                            </span>
                                            {isSelf && <Badge variant="info">You</Badge>}
                                        </div>
                                        <div
                                            className="text-xs truncate"
                                            style={{ color: 'var(--hf-text-muted)' }}
                                        >
                                            {u.email}
                                        </div>
                                    </div>
                                </div>

                                <Badge
                                    variant={isAdmin ? 'accent' : 'neutral'}
                                    icon={
                                        isAdmin ? (
                                            <Crown className="w-3 h-3" aria-hidden="true" />
                                        ) : (
                                            <UserIcon className="w-3 h-3" aria-hidden="true" />
                                        )
                                    }
                                >
                                    {isAdmin ? 'Admin' : 'User'}
                                </Badge>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="hf-mono">
                                    <span
                                        className="font-semibold"
                                        style={{ color: 'var(--hf-accent-text)' }}
                                    >
                                        Lv.{u.level}
                                    </span>
                                    <span className="ml-2" style={{ color: 'var(--hf-text-muted)' }}>
                                        {u.totalXP} XP
                                    </span>
                                </div>
                                <span className="hf-mono" style={{ color: 'var(--hf-text-muted)' }}>
                                    Joined {formatJoined(u.createdAt)}
                                </span>
                            </div>

                            <div className="hf-admin-mobile-actions">
                                <button
                                    type="button"
                                    className="hf-admin-mobile-act-btn"
                                    aria-label={`Edit ${u.username}`}
                                    onClick={() => onEditUser(u)}
                                >
                                    <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Edit</span>
                                </button>
                                <button
                                    type="button"
                                    className="hf-admin-mobile-act-btn"
                                    aria-label={`Change role for ${u.username}`}
                                    disabled={isSelf && isAdmin}
                                    onClick={() => onRequestRoleChange(u)}
                                >
                                    <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Role</span>
                                </button>
                                <button
                                    type="button"
                                    className="hf-admin-mobile-act-btn"
                                    aria-label={`Export PDF for ${u.username}`}
                                    onClick={() => onExport(u, 'pdf')}
                                    disabled={exportingKey !== null}
                                >
                                    <FileType className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>PDF</span>
                                </button>
                                <button
                                    type="button"
                                    className="hf-admin-mobile-act-btn"
                                    aria-label={`Export CSV for ${u.username}`}
                                    onClick={() => onExport(u, 'csv')}
                                    disabled={exportingKey !== null}
                                >
                                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>CSV</span>
                                </button>
                                <button
                                    type="button"
                                    className="hf-admin-mobile-act-btn hf-admin-mobile-act-btn--danger"
                                    aria-label={`Delete ${u.username}`}
                                    disabled={isSelf}
                                    onClick={() => onRequestDelete(u)}
                                >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Delete</span>
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* Pagination */}
            <div className="hf-admin-pagination">
                <p className="hf-admin-page-info">
                    Showing{' '}
                    <strong style={{ color: 'var(--hf-text-primary)' }}>
                        {startIdx}–{endIdx}
                    </strong>{' '}
                    of <strong style={{ color: 'var(--hf-text-primary)' }}>{totalFiltered}</strong>{' '}
                    {totalFiltered === 1 ? 'user' : 'users'}
                </p>

                <div className="hf-admin-pager-row">
                    <button
                        id="adm-prev"
                        type="button"
                        className="hf-admin-pager-btn"
                        aria-label="Previous page"
                        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>

                    {visiblePages.map((p, idx, arr) => (
                        <React.Fragment key={p}>
                            {idx > 0 && arr[idx - 1] !== p - 1 && (
                                <span
                                    className="hf-mono text-xs px-1"
                                    style={{ color: 'var(--hf-text-muted)' }}
                                    aria-hidden="true"
                                >
                                    …
                                </span>
                            )}
                            <button
                                id={`adm-page-${p}`}
                                type="button"
                                className={`hf-admin-pager-btn ${
                                    p === currentPage ? 'hf-admin-pager-btn--active' : ''
                                }`}
                                aria-label={`Page ${p}`}
                                aria-current={p === currentPage ? 'page' : undefined}
                                onClick={() => onPageChange(p)}
                            >
                                {p}
                            </button>
                        </React.Fragment>
                    ))}

                    <button
                        id="adm-next"
                        type="button"
                        className="hf-admin-pager-btn"
                        aria-label="Next page"
                        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                    >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </>
    );
};

