import React from 'react';
import { BarChart3 } from 'lucide-react';
import { Badge } from '../ui';
import { ADMIN_CATEGORY_COLORS } from './adminTypes';

export interface AdminCategoryChartProps {
    data: { _id: string; count: number }[];
}

/**
 * Horizontal breakdown chart displaying real habit distribution across categories
 * in HabitFlow's botanical emerald-to-teal scale.
 */
export const AdminCategoryChart: React.FC<AdminCategoryChartProps> = ({ data }) => {
    const maxCount = Math.max(...data.map((d) => d.count), 1);

    return (
        <section className="hf-admin-panel hf-admin-panel-pad" aria-labelledby="adm-cat-heading">
            <div className="hf-admin-sec-head hf-admin-sec-head--flush">
                <div className="hf-admin-sec-title-row">
                    <span className="hf-admin-kpi-icon" aria-hidden="true">
                        <BarChart3 className="w-4 h-4" />
                    </span>
                    <h2 id="adm-cat-heading" className="hf-admin-sec-title">
                        Habits by Category
                    </h2>
                </div>
                <Badge variant="neutral">{data.length}</Badge>
            </div>

            {data.length > 0 ? (
                <div className="flex flex-col gap-3">
                    {data.map((cat, idx) => {
                        const pct = Math.max(4, Math.round((cat.count / maxCount) * 100));
                        const fillColor =
                            ADMIN_CATEGORY_COLORS[idx % ADMIN_CATEGORY_COLORS.length];
                        return (
                            <div key={cat._id || `cat-${idx}`} className="hf-admin-cat-row">
                                <span
                                    className="hf-admin-cat-lbl"
                                    title={cat._id || 'Other'}
                                >
                                    {cat._id || 'Other'}
                                </span>
                                <div className="hf-admin-cat-track" aria-hidden="true">
                                    <div
                                        className="hf-admin-cat-fill"
                                        style={{ width: `${pct}%`, background: fillColor }}
                                    />
                                </div>
                                <span className="hf-admin-cat-val">{cat.count}</span>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <p
                    className="text-sm text-center py-6"
                    style={{ color: 'var(--hf-text-muted)' }}
                >
                    No habit categories recorded yet.
                </p>
            )}
        </section>
    );
};

