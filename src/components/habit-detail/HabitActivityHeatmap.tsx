import React, { useMemo, useState } from 'react';
import { format, isFuture, parseISO } from 'date-fns';
import { Activity } from 'lucide-react';
import { DailyLog } from '../../types';
import { Badge } from '../ui';

export interface HabitActivityHeatmapProps {
    logs: DailyLog[];
    onSelectDay: (day: Date) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/**
 * 12-week Sunday-Saturday activity intensity matrix preserving existing date indexing
 * and adding an inline non-clipping inspection readout on hover or focus.
 */
export const HabitActivityHeatmap: React.FC<HabitActivityHeatmapProps> = ({
    logs,
    onSelectDay,
}) => {
    const [inspectedText, setInspectedText] = useState<string>('Hover or focus a day cell');

    const logByDate = useMemo(() => {
        const map = new Map<string, DailyLog>();
        for (const entry of logs) {
            map.set(format(parseISO(entry.date), 'yyyy-MM-dd'), entry);
        }
        return map;
    }, [logs]);

    const monthColumns = useMemo(() => {
        return Array.from({ length: 12 }).map((_, wi) => {
            const d = new Date();
            d.setDate(d.getDate() - (11 - wi) * 7);
            return wi % 3 === 0 ? format(d, 'MMM') : '';
        });
    }, []);

    return (
        <section id="heatmap" className="hf-hd-card" aria-labelledby="hd-heat-heading">
            <div className="hf-hd-card-header">
                <div className="hf-hd-card-title-group">
                    <span className="hf-hd-card-icon" aria-hidden="true">
                        <Activity className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                        <h2 id="hd-heat-heading" className="hf-hd-card-title">
                            Activity Heatmap
                        </h2>
                        <p className="hf-hd-card-sub hf-hd-card-sub--truncate">{inspectedText}</p>
                    </div>
                </div>

                <Badge variant="neutral">Last 12 weeks</Badge>
            </div>

            <div className="hf-hd-heatmap-scroll">
                <div className="hf-hd-heatmap-matrix">
                    <div className="hf-hd-heat-months" aria-hidden="true">
                        <div />
                        {monthColumns.map((lbl, idx) => (
                            <div key={idx} className="hf-hd-heat-month-lbl">
                                {lbl}
                            </div>
                        ))}
                    </div>

                    {WEEKDAYS.map((dayName, di) => (
                        <div key={dayName} className="hf-hd-heat-row">
                            <span className="hf-hd-heat-day">{dayName}</span>
                            {Array.from({ length: 12 }).map((_, wi) => {
                                const cd = new Date();
                                cd.setDate(cd.getDate() - (11 - wi) * 7 - (cd.getDay() - di));
                                const ds = format(cd, 'yyyy-MM-dd');
                                const log = logByDate.get(ds);
                                const future = isFuture(cd);
                                const hasNote = Boolean(log?.note?.trim().length);

                                const statusText = future
                                    ? 'Upcoming'
                                    : log?.completed
                                    ? 'Completed'
                                    : log
                                    ? 'Missed'
                                    : 'No entry';

                                const readout = `${format(cd, 'MMM d, yyyy')} · ${statusText}${
                                    hasNote ? ` · ${log!.note}` : ''
                                }`;

                                const cellClass = [
                                    'hf-hd-heat-cell',
                                    future
                                        ? 'hf-hd-heat-cell--future'
                                        : log?.completed
                                        ? hasNote
                                            ? 'hf-hd-heat-cell--noted'
                                            : 'hf-hd-heat-cell--done'
                                        : log && !log.completed
                                        ? 'hf-hd-heat-cell--missed'
                                        : '',
                                ]
                                    .filter(Boolean)
                                    .join(' ');

                                return (
                                    <button
                                        key={`${wi}-${di}`}
                                        type="button"
                                        disabled={future}
                                        className={cellClass}
                                        onClick={() => !future && onSelectDay(cd)}
                                        onMouseEnter={() => setInspectedText(readout)}
                                        onFocus={() => setInspectedText(readout)}
                                        onMouseLeave={() =>
                                            setInspectedText('Hover or focus a day cell')
                                        }
                                        title={readout}
                                        aria-label={readout}
                                    />
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <div className="hf-hd-heat-legend" aria-label="Heatmap color scale">
                <div className="hf-hd-heat-scale">
                    <span>Less</span>
                    <span
                        className="hf-hd-heat-swatch"
                        style={{ background: 'var(--hf-heat-0)' }}
                        aria-hidden="true"
                    />
                    <span
                        className="hf-hd-heat-swatch"
                        style={{ background: 'var(--hf-heat-1)' }}
                        aria-hidden="true"
                    />
                    <span
                        className="hf-hd-heat-swatch"
                        style={{ background: 'var(--hf-heat-2)' }}
                        aria-hidden="true"
                    />
                    <span
                        className="hf-hd-heat-swatch"
                        style={{ background: 'var(--hf-heat-3)' }}
                        aria-hidden="true"
                    />
                    <span
                        className="hf-hd-heat-swatch"
                        style={{ background: 'var(--hf-heat-4)' }}
                        aria-hidden="true"
                    />
                    <span>More</span>
                </div>

                <div className="hf-hd-heat-scale">
                    <span
                        className="hf-hd-heat-swatch"
                        style={{
                            background: 'var(--hf-heat-missed)',
                            border: '1px solid var(--hf-danger-border)',
                        }}
                        aria-hidden="true"
                    />
                    <span>Missed</span>
                </div>
            </div>
        </section>
    );
};
