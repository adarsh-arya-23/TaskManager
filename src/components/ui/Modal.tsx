import React, { useEffect, useId, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { trapTabFocus } from '../../utils/focusTrap';
import { Button, IconButton } from './Button';

export interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    size?: 'sm' | 'md' | 'lg';
    footer?: React.ReactNode;
    children: React.ReactNode;
}

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Accessible modal dialog that adapts into a bottom sheet below 640px.
 * Handles Escape key dismissal and focus return cleanly.
 */
export const Modal: React.FC<ModalProps> = ({
    open,
    onClose,
    title,
    subtitle,
    size = 'md',
    footer,
    children,
}) => {
    const titleId = useId();
    const shouldReduceMotion = useReducedMotion();
    const dialogRef = useRef<HTMLDivElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!open) return;
        previousFocusRef.current = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const focusTimer = window.setTimeout(() => {
            closeButtonRef.current?.focus();
        }, 0);

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
                return;
            }
            trapTabFocus(dialogRef.current, e);
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.clearTimeout(focusTimer);
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
            if (previousFocusRef.current?.isConnected) {
                previousFocusRef.current.focus();
            }
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="hf-modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) onClose();
                    }}
                >
                    <motion.div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={titleId}
                        className={`hf-modal hf-modal--${size}`}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: MODAL_EASE }}
                    >
                        <div className="hf-modal-header">
                            <div>
                                <h2 id={titleId} className="hf-modal-title">
                                    {title}
                                </h2>
                                {subtitle && <p className="hf-modal-sub">{subtitle}</p>}
                            </div>
                            <IconButton
                                ref={closeButtonRef}
                                variant="ghost"
                                label="Close dialog"
                                onClick={onClose}
                            >
                                <X className="w-4 h-4" aria-hidden="true" />
                            </IconButton>
                        </div>

                        <div className="hf-modal-body">{children}</div>

                        {footer && <div className="hf-modal-footer">{footer}</div>}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export interface ConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    destructive?: boolean;
}

/**
 * Accessible confirmation dialog replacing native window.confirm().
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    open,
    onClose,
    onConfirm,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    loading = false,
    destructive = true,
}) => {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title={title}
            size="sm"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        {cancelLabel}
                    </Button>
                    <Button
                        variant={destructive ? 'danger' : 'primary'}
                        onClick={onConfirm}
                        loading={loading}
                    >
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <p className="text-sm leading-relaxed" style={{ color: 'var(--hf-text-secondary)' }}>
                {description}
            </p>
        </Modal>
    );
};

