import React from 'react';
import { TrendingUp } from 'lucide-react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { Badge, EmptyState } from '../ui';

export interface TrendPoint {
    date: string;
    completed: number;
}

export interface HabitTrendChartProps {
    data: TrendPoint[];
}

/**
 * 30-day completion curve themed dynamically for HabitFlow light and dark palettes.
 */
export const HabitTrendChart: React.FC<HabitTrendChartProps> = ({ data }) => {
    const { theme } = useTheme();
    const isLight = theme === 'light';

    const palette = isLight
        ? {
              line: '#047857',
              dot: '#047857',
              activeDot: '#052E16',
              axis: '#4B5563',
              grid: 'rgba(4, 120, 87, 0.14)',
              tooltipBg: '#FFFFFF',
              tooltipBorder: 'rgba(4, 120, 87, 0.28)',
              tooltipText: '#052E16',
          }
        : {
              line: '#10B981',
              dot: '#34D399',
              activeDot: '#D1FAE5',
              axis: '#94A3B8',
              grid: 'rgba(209, 250, 229, 0.10)',
              tooltipBg: '#1E293B',
              tooltipBorder: 'rgba(16, 185, 129, 0.34)',
              tooltipText: '#F8FAFC',
          };

    return (
        <section id="trend" className="hf-hd-card" aria-labelledby="hd-trend-heading">
            <div className="hf-hd-card-header">
                <div className="hf-hd-card-title-group">
                    <span className="hf-hd-card-icon" aria-hidden="true">
                        <TrendingUp className="w-4 h-4" />
                    </span>
                    <div>
                        <h2 id="hd-trend-heading" className="hf-hd-card-title">
                            30-Day Trend
                        </h2>
                        <p className="hf-hd-card-sub">Recent completion cadence</p>
                    </div>
                </div>

                {data.length > 0 && <Badge variant="neutral">{data.length} pts</Badge>}
            </div>

            {data.length > 0 ? (
                <div className="hf-hd-chart-box">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 2 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                            <XAxis
                                dataKey="date"
                                stroke={palette.axis}
                                tick={{ fontSize: 11, fill: palette.axis }}
                                tickLine={false}
                                minTickGap={16}
                            />
                            <YAxis
                                stroke={palette.axis}
                                tick={{ fontSize: 11, fill: palette.axis }}
                                tickLine={false}
                                domain={[0, 1]}
                                ticks={[0, 1]}
                                tickFormatter={(v) => (v === 1 ? 'Done' : 'Miss')}
                            />
                            <RechartsTooltip
                                contentStyle={{
                                    background: palette.tooltipBg,
                                    border: `1px solid ${palette.tooltipBorder}`,
                                    borderRadius: '10px',
                                    fontSize: '12px',
                                    color: palette.tooltipText,
                                    boxShadow: 'var(--hf-shadow-sm)',
                                }}
                                labelStyle={{ fontWeight: 600, marginBottom: '2px' }}
                                formatter={(value: number) => [
                                    value === 1 ? 'Completed' : 'Missed',
                                    'Status',
                                ]}
                            />
                            <Line
                                type="monotone"
                                dataKey="completed"
                                stroke={palette.line}
                                strokeWidth={2.5}
                                dot={{ fill: palette.dot, r: 3, strokeWidth: 0 }}
                                activeDot={{ fill: palette.activeDot, r: 5, stroke: palette.line, strokeWidth: 2 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <EmptyState
                    icon={<TrendingUp className="w-6 h-6" aria-hidden="true" />}
                    title="No activity logged yet"
                    description="Select any day on the calendar above to record your first check-in and unlock your 30-day trend curve."
                />
            )}
        </section>
    );
};

