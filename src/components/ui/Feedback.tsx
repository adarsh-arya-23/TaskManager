import React from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, X, AlertTriangle } from 'lucide-react';

export interface SkeletonProps {
    width?: string | number;
    height?: string | number;
    rounded?: string;
    className?: string;
}

/**
 * Theme-aware loading skeleton block respecting prefers-reduced-motion.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
    width = '100%',
    height = 16,
    rounded,
    className = '',
}) => (
    <div
        aria-hidden="true"
        className={`hf-skeleton ${className}`.trim()}
        style={{
            width,
            height,
            borderRadius: rounded,
        }}
    />
);

export interface LoadingSpinnerProps {
    label?: string;
    size?: number;
}

/**
 * Accessible emerald spinner replacing legacy purple loading indicators.
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    label = 'Loading…',
    size = 24,
}) => (
    <div className="inline-flex items-center gap-2.5" role="status" aria-live="polite">
        <Loader2
            className="animate-spin"
            style={{ width: size, height: size, color: 'var(--hf-accent-text)' }}
            aria-hidden="true"
        />
        <span className="text-sm font-medium" style={{ color: 'var(--hf-text-muted)' }}>
            {label}
        </span>
    </div>
);

export interface EmptyStateProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: React.ReactNode;
}

/**
 * Editorial empty-state frame with Playfair Display heading and concise guidance.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
    icon,
    title,
    description,
    action,
}) => (
    <div className="hf-empty">
        <div className="hf-empty-icon" aria-hidden="true">
            {icon}
        </div>
        <h3 className="hf-empty-title">{title}</h3>
        <p className="hf-empty-desc">{description}</p>
        {action}
    </div>
);

export type ToastTone = 'success' | 'warning' | 'danger' | 'info';

export interface ToastItem {
    id: string;
    tone: ToastTone;
    message: string;
}

const TOAST_ICONS: Record<ToastTone, React.ReactNode> = {
    success: <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--hf-success-fg)' }} />,
    warning: <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--hf-warning-fg)' }} />,
    danger: <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--hf-danger-fg)' }} />,
    info: <Info className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--hf-info-fg)' }} />,
};

export interface ToastProps {
    toast: ToastItem;
    onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
    const isUrgent = toast.tone === 'danger' || toast.tone === 'warning';
    return (
        <div
            role={isUrgent ? 'alert' : 'status'}
            aria-live={isUrgent ? 'assertive' : 'polite'}
            className={`hf-toast hf-toast--${toast.tone}`}
        >
            <span className="mt-0.5" aria-hidden="true">
                {TOAST_ICONS[toast.tone]}
            </span>
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="hf-search-clear"
                style={{ position: 'static' }}
                aria-label="Dismiss notification"
            >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
        </div>
    );
};

export const ToastRegion: React.FC<{
    toasts: ToastItem[];
    onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
    if (toasts.length === 0) return null;
    return (
        <div className="hf-toast-region" aria-label="Notifications">
            {toasts.map((t) => (
                <Toast key={t.id} toast={t} onDismiss={onDismiss} />
            ))}
        </div>
    );
};

