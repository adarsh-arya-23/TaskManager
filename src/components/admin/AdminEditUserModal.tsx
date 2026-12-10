import React from 'react';
import { AlertTriangle, Save } from 'lucide-react';
import { Button, InputField, Modal, SelectField } from '../ui';
import { AdminUserRecord } from './adminTypes';

export interface AdminEditUserModalProps {
    open: boolean;
    form: Partial<AdminUserRecord>;
    originalRole?: 'user' | 'admin';
    isSelf: boolean;
    saving: boolean;
    onChange: (next: Partial<AdminUserRecord>) => void;
    onSubmit: () => void;
    onClose: () => void;
}

/**
 * Accessible modal for updating user account profile, progression, and role.
 * Built cleanly on Phase 1 Modal, InputField, and SelectField primitives.
 */
export const AdminEditUserModal: React.FC<AdminEditUserModalProps> = ({
    open,
    form,
    originalRole,
    isSelf,
    saving,
    onChange,
    onSubmit,
    onClose,
}) => {
    const roleChanged = Boolean(originalRole && form.role && form.role !== originalRole);

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <Modal
            open={open}
            onClose={() => {
                if (!saving) onClose();
            }}
            title="Edit User"
            subtitle={form.email}
            size="md"
            footer={
                <>
                    <Button
                        id="adm-modal-cancel"
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </Button>
                    <Button
                        id="adm-modal-save"
                        type="submit"
                        form="hf-admin-edit-user-form"
                        variant="primary"
                        loading={saving}
                        iconLeft={!saving ? <Save className="w-4 h-4" aria-hidden="true" /> : undefined}
                    >
                        {saving ? 'Saving...' : roleChanged ? 'Review Role & Save' : 'Save Changes'}
                    </Button>
                </>
            }
        >
            <form
                id="hf-admin-edit-user-form"
                onSubmit={handleFormSubmit}
                className="flex flex-col gap-4"
            >
                <InputField
                    id="adm-edit-username"
                    label="Username"
                    type="text"
                    required
                    value={form.username ?? ''}
                    onChange={(e) => onChange({ ...form, username: e.target.value })}
                    disabled={saving}
                />

                <InputField
                    id="adm-edit-email"
                    label="Email Address"
                    type="email"
                    required
                    value={form.email ?? ''}
                    onChange={(e) => onChange({ ...form, email: e.target.value })}
                    disabled={saving}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                        id="adm-edit-level"
                        label="Level"
                        type="number"
                        min={0}
                        value={form.level ?? 0}
                        onChange={(e) =>
                            onChange({ ...form, level: parseInt(e.target.value, 10) || 0 })
                        }
                        disabled={saving}
                    />

                    <InputField
                        id="adm-edit-xp"
                        label="Total XP"
                        type="number"
                        min={0}
                        value={form.totalXP ?? 0}
                        onChange={(e) =>
                            onChange({ ...form, totalXP: parseInt(e.target.value, 10) || 0 })
                        }
                        disabled={saving}
                    />
                </div>

                <SelectField
                    id="adm-edit-role"
                    label="Role"
                    value={form.role ?? 'user'}
                    onChange={(e) =>
                        onChange({ ...form, role: e.target.value as 'user' | 'admin' })
                    }
                    disabled={saving || isSelf}
                    options={[
                        { value: 'user', label: 'User' },
                        { value: 'admin', label: 'Admin' },
                    ]}
                />

                {isSelf && (
                    <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--hf-text-muted)' }}
                    >
                        Self-demotion is restricted on your active administrator account.
                    </p>
                )}

                {roleChanged && !isSelf && (
                    <div
                        className="flex items-start gap-2.5 p-3 rounded-xl text-xs leading-relaxed border"
                        style={{
                            background: 'var(--hf-warning-bg)',
                            borderColor: 'var(--hf-warning-border)',
                            color: 'var(--hf-warning-fg)',
                        }}
                    >
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                            {`Changing this account role to ${
                                form.role === 'admin' ? 'Admin' : 'User'
                            } requires confirmation in the next step.`}
                        </span>
                    </div>
                )}
            </form>
        </Modal>
    );
};

