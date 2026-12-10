import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, SearchField } from '../ui';
import { RoleFilter } from './adminTypes';

export interface AdminFiltersProps {
    searchTerm: string;
    roleFilter: RoleFilter;
    counts: {
        all: number;
        admin: number;
        user: number;
    };
    onSearchChange: (next: string) => void;
    onRoleFilterChange: (next: RoleFilter) => void;
    onReset: () => void;
}

/**
 * Single unified search field and role filter strip for the User Management console.
 */
export const AdminFilters: React.FC<AdminFiltersProps> = ({
    searchTerm,
    roleFilter,
    counts,
    onSearchChange,
    onRoleFilterChange,
    onReset,
}) => {
    const hasActiveFilter = searchTerm.trim().length > 0 || roleFilter !== 'all';

    return (
        <div className="hf-admin-filters">
            <div className="hf-admin-search-box">
                <SearchField
                    id="adm-table-search"
                    label="Search users"
                    value={searchTerm}
                    onValueChange={onSearchChange}
                    placeholder="Search username or email..."
                />
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <div
                    className="hf-admin-role-pills"
                    role="group"
                    aria-label="Filter users by role"
                >
                    {[
                        { id: 'all' as const, label: 'All', count: counts.all },
                        { id: 'admin' as const, label: 'Admins', count: counts.admin },
                        { id: 'user' as const, label: 'Users', count: counts.user },
                    ].map((opt) => {
                        const active = roleFilter === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onRoleFilterChange(opt.id)}
                                className={`hf-admin-filter-pill ${
                                    active ? 'hf-admin-filter-pill--active' : ''
                                }`}
                            >
                                <span>{opt.label}</span>
                                <span className="hf-mono text-[11px] opacity-80">{opt.count}</span>
                            </button>
                        );
                    })}
                </div>

                {hasActiveFilter && (
                    <Button
                        variant="ghost"
                        size="sm"
                        iconLeft={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
                        onClick={onReset}
                    >
                        Reset
                    </Button>
                )}
            </div>
        </div>
    );
};

