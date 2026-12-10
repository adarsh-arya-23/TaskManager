import React from 'react';
import { format } from 'date-fns';
import { RefreshCw, Shield } from 'lucide-react';
import { Button } from '../ui';

export interface AdminHeaderProps {
    adminUsername?: string;
    lastUpdated: Date;
    refreshing: boolean;
    onRefresh: () => void;
}

/**
 * Compact operational console header establishing admin context and providing
 * manual refresh alongside the real client-side sync timestamp.
 */
export const AdminHeader: React.FC<AdminHeaderProps> = ({
    adminUsername,
    lastUpdated,
    refreshing,
    onRefresh,
}) => {
    return (
        <header className="hf-admin-header">
            <div>
                <div className="hf-admin-eyebrow">
                    <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Admin Console{adminUsername ? ` · ${adminUsername}` : ''}</span>
                </div>
                <h1 className="hf-admin-title">Platform Overview</h1>
                <p className="hf-admin-sub">
                    Manage user accounts, role permissions, and aggregate platform engagement.
                </p>
            </div>

            <div className="hf-admin-header-controls">
                <span className="hf-admin-timestamp">
                    Synced {format(lastUpdated, 'HH:mm')}
                </span>
                <Button
                    id="adm-refresh"
                    variant="secondary"
                    size="sm"
                    onClick={onRefresh}
                    disabled={refreshing}
                    iconLeft={
                        <RefreshCw
                            className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                            aria-hidden="true"
                        />
                    }
                    aria-label="Refresh platform data"
                >
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                </Button>
            </div>
        </header>
    );
};

