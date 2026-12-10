import React from 'react';
import { format } from 'date-fns';
import { Check, X } from 'lucide-react';
import { DailyLog } from '../../types';
import { Badge, Button, Modal, TextareaField } from '../ui';

export interface DayLogModalProps {
    open: boolean;
    selectedDate: Date | null;
    existingLog?: DailyLog;
    noteText: string;
    saving: boolean;
    onNoteChange: (value: string) => void;
    onClose: () => void;
    onSave: (completed: boolean) => void;
}

/**
 * Accessible daily check-in and note logging dialog (bottom sheet below 640px).
 * Preserves existing single-click Completed / Missed submission behavior.
 */
export const DayLogModal: React.FC<DayLogModalProps> = ({
    open,
    selectedDate,
    existingLog,
    noteText,
    saving,
    onNoteChange,
    onClose,
    onSave,
}) => {
    const title = selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Daily Check-In';
    const isCompleted = existingLog?.completed === true;
    const isMissed = Boolean(existingLog && !existingLog.completed);

    return (
        <Modal
            open={Boolean(open && selectedDate)}
            onClose={() => {
                if (!saving) onClose();
            }}
            title={title}
            subtitle="Mark this day and optionally add a reflection note."
            size="sm"
            footer={
                <Button variant="secondary" onClick={onClose} disabled={saving}>
                    Cancel
                </Button>
            }
        >
            <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="hf-label">Status</span>
                    {isCompleted ? (
                        <Badge variant="success">Currently: Completed</Badge>
                    ) : isMissed ? (
                        <Badge variant="danger">Currently: Missed</Badge>
                    ) : (
                        <Badge variant="neutral">Not logged yet</Badge>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <p className="text-sm" style={{ color: 'var(--hf-text-secondary)' }}>
                        Did you complete this habit on {selectedDate ? format(selectedDate, 'MMM d') : 'this day'}?
                    </p>
                    <div className="hf-hd-day-actions">
                        <button
                            id="hd-log-completed"
                            type="button"
                            disabled={saving}
                            onClick={() => onSave(true)}
                            className={`hf-hd-status-btn hf-hd-status-btn--done ${
                                isCompleted ? 'is-current' : ''
                            }`.trim()}
                            aria-label="Mark as completed"
                        >
                            <Check className="w-5 h-5" aria-hidden="true" />
                            <span>{saving ? 'Saving...' : 'Completed'}</span>
                        </button>

                        <button
                            id="hd-log-missed"
                            type="button"
                            disabled={saving}
                            onClick={() => onSave(false)}
                            className={`hf-hd-status-btn hf-hd-status-btn--missed ${
                                isMissed ? 'is-current' : ''
                            }`.trim()}
                            aria-label="Mark as missed"
                        >
                            <X className="w-5 h-5" aria-hidden="true" />
                            <span>{saving ? 'Saving...' : 'Missed'}</span>
                        </button>
                    </div>
                </div>

                <TextareaField
                    id="habit-note"
                    label="Note (optional)"
                    value={noteText}
                    onChange={(e) => onNoteChange(e.target.value)}
                    rows={3}
                    disabled={saving}
                    placeholder="e.g., Completed morning session or Missed due to travel"
                />
            </div>
        </Modal>
    );
};

