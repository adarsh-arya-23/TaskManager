import React from 'react';
import { ConfirmDialog } from '../ui';
import { AdminUserRecord } from './adminTypes';

export interface AdminRoleDialogProps {
    targetUser: AdminUserRecord | null;
    nextRole: 'user' | 'admin' | null;
    isSelf: boolean;
    loading: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

/**
 * Confirmation safeguard explaining the privilege impact of promoting or demoting a user.
 */
export const AdminRoleDialog: React.FC<AdminRoleDialogProps> = ({
    targetUser,
    nextRole,
    isSelf,
    loading,
    onClose,
    onConfirm,
}) => {
    const isPromoting = nextRole === 'admin';

    const buildDescription = (): string => {
        if (!targetUser || !nextRole) return '';
        if (isSelf && !isPromoting) {
            return `Administrators cannot remove their own Admin privileges.`;
        }
        if (isPromoting) {
            return `Promote "${targetUser.username}" to Admin? Administrators can view all user accounts, edit levels/XP/roles, export user data, and delete accounts.`;
        }
        return `Demote "${targetUser.username}" to standard User? They will immediately lose Admin Console permissions and management privileges.`;
    };

    return (
        <ConfirmDialog
            open={Boolean(targetUser && nextRole)}
            onClose={onClose}
            onConfirm={onConfirm}
            title={isPromoting ? 'Promote to Admin' : 'Change Role to User'}
            description={buildDescription()}
            confirmLabel={isPromoting ? 'Confirm Admin Promotion' : 'Confirm Role Change'}
            cancelLabel="Cancel"
            loading={loading}
            destructive={!isPromoting}
        />
    );
};

