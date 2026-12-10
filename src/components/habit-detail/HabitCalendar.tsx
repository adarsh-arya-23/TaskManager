import React, { useMemo } from 'react';
import {
    eachDayOfInterval,
    endOfMonth,
    format,
    isFuture,
    isToday,
    parseISO,
    startOfMonth,
} from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { DailyLog } from '../../types';

export interface HabitCalendarProps {
    currentMonth: Date;
    logs: DailyLog[];
    onPrevMonth: () => void;
    onNextMonth: () => void;
    onSelectDay: (day: Date) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/**
 * Monthly activity check-in calendar preserving existing date evaluation,
 * future-date disabling, and day-note modal selection.
 */
export const HabitCalendar: React.FC<HabitCalendarProps> = ({
    currentMonth,
    logs,
    onPrevMonth,
    onNextMonth,
    onSelectDay,
}) => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const logByDate = useMemo(() => {
        const map = new Map<string, DailyLog>();
        for (const entry of logs) {
            map.set(format(parseISO(entry.date), 'yyyy-MM-dd'), entry);
        }
        return map;
    }, [logs]);

    return (
        <section id="calendar" className="hf-hd-card" aria-labelledby="hd-cal-heading">
            <div className="hf-hd-card-header">
                <div className="hf-hd-card-title-group">
                    <span className="hf-hd-card-icon" aria-hidden="true">
                        <CalendarIcon className="w-4 h-4" />
                    </span>
                    <div>
                        <h2 id="hd-cal-heading" className="hf-hd-card-title">
                            Activity Calendar
                        </h2>
                        <p className="hf-hd-card-sub">Select any past or current day to log</p>
                    </div>
                </div>

                <div className="hf-hd-cal-nav">
                    <button
                        type="button"
                        onClick={onPrevMonth}
                        className="hf-hd-cal-nav-btn"
                        aria-label="Previous month"
                    >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="hf-hd-month-lbl">{format(currentMonth, 'MMM yyyy')}</span>
                    <button
                        type="button"
                        onClick={onNextMonth}
                        className="hf-hd-cal-nav-btn"
                        aria-label="Next month"
                    >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            </div>

            <div>
                <div className="hf-hd-cal-weekdays" aria-hidden="true">
                    {WEEKDAYS.map((d) => (
                        <div key={d} className="hf-hd-cal-weekday">
                            {d}
                        </div>
                    ))}
                </div>

                <div className="hf-hd-cal-grid" role="grid" aria-label="Activity calendar">
                    {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                        <div key={`empty-${i}`} role="gridcell" aria-hidden="true" />
                    ))}

                    {daysInMonth.map((day) => {
                        const dateStr = format(day, 'yyyy-MM-dd');
                        const log = logByDate.get(dateStr);
                        const done = log?.completed;
                        const missed = Boolean(log && !log.completed);
                        const todayDay = isToday(day);
                        const future = isFuture(day);
                        const hasNote = Boolean(log?.note?.trim().length);

                        const cellClasses = [
                            'hf-hd-cal-cell',
                            done ? 'hf-hd-cal-cell--done' : '',
                            missed ? 'hf-hd-cal-cell--missed' : '',
                            todayDay ? 'hf-hd-cal-cell--today' : '',
                            future ? 'hf-hd-cal-cell--future' : '',
                        ]
                            .filter(Boolean)
                            .join(' ');

                        const statusLabel = done ? 'Completed' : missed ? 'Missed' : '';
                        const titleParts = [
                            format(day, 'MMM d, yyyy'),
                            statusLabel,
                            hasNote ? `Note: ${log!.note}` : '',
                        ].filter(Boolean);

                        return (
                            <button
                                key={dateStr}
                                type="button"
                                role="gridcell"
                                onClick={() => onSelectDay(day)}
                                disabled={future}
                                className={cellClasses}
                                title={titleParts.join(' · ')}
                                aria-label={`${format(day, 'MMMM d, yyyy')}${
                                    done ? ', completed' : missed ? ', missed' : ''
                                }${hasNote ? ', has note' : ''}`}
                                aria-pressed={Boolean(done)}
                            >
                                <span>{format(day, 'd')}</span>
                                {hasNote && <span className="hf-hd-cal-note-dot" aria-hidden="true" />}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="hf-hd-cal-legend" aria-label="Calendar legend">
                <span className="hf-hd-leg-item">
                    <span className="hf-hd-leg-swatch hf-hd-leg-swatch--done" aria-hidden="true" />
                    Completed
                </span>
                <span className="hf-hd-leg-item">
                    <span className="hf-hd-leg-swatch hf-hd-leg-swatch--missed" aria-hidden="true" />
                    Missed
                </span>
                <span className="hf-hd-leg-item">
                    <span className="hf-hd-leg-swatch hf-hd-leg-swatch--today" aria-hidden="true" />
                    Today
                </span>
                <span className="hf-hd-leg-item">
                    <span className="hf-hd-leg-swatch--note" aria-hidden="true" />
                    Note attached
                </span>
            </div>
        </section>
    );
};

