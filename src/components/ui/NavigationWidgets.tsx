import React, { useId, useState } from 'react';

export interface TabItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
    panelId?: string;
}

export interface TabsProps {
    items: TabItem[];
    activeId: string;
    onChange: (id: string) => void;
    fullWidth?: boolean;
    ariaLabel?: string;
}

/**
 * Accessible segmented tab strip with Left/Right arrow keyboard navigation.
 */
export const Tabs: React.FC<TabsProps> = ({
    items,
    activeId,
    onChange,
    fullWidth = false,
    ariaLabel = 'Tabs',
}) => {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            onChange(items[(idx + 1) % items.length].id);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            onChange(items[(idx - 1 + items.length) % items.length].id);
        }
    };

    return (
        <div
            role="tablist"
            aria-label={ariaLabel}
            className={`hf-tabs ${fullWidth ? 'hf-tabs--full' : ''}`.trim()}
        >
            {items.map((item, idx) => {
                const selected = item.id === activeId;
                return (
                    <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls={item.panelId}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => onChange(item.id)}
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                        className={`hf-tab ${selected ? 'hf-tab--active' : ''}`.trim()}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </button>
                );
            })}
        </div>
    );
};

export interface TooltipProps {
    content: string;
    children: React.ReactElement;
}

/**
 * Accessible tooltip activated via pointer hover or keyboard focus.
 */
export const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
    const [open, setOpen] = useState(false);
    const tooltipId = useId();

    return (
        <span
            className="hf-tooltip-wrap"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
        >
            {React.cloneElement(children, {
                'aria-describedby': open ? tooltipId : undefined,
            })}
            {open && (
                <span id={tooltipId} role="tooltip" className="hf-tooltip">
                    {content}
                </span>
            )}
        </span>
    );
};

export interface ProgressBarProps {
    value: number;
    max?: number;
    label?: string;
    showPercent?: boolean;
}

/**
 * Accessible emerald gradient progress bar with tabular numeric percentage readout.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
    value,
    max = 100,
    label = 'Progress',
    showPercent = false,
}) => {
    const clamped = Math.min(100, Math.max(0, max > 0 ? Math.round((value / max) * 100) : 0));

    return (
        <div className="flex flex-col gap-1.5 w-full">
            {(label || showPercent) && (
                <div className="flex items-center justify-between gap-2 text-xs">
                    <span style={{ color: 'var(--hf-text-muted)' }}>{label}</span>
                    {showPercent && (
                        <span className="hf-mono font-semibold" style={{ color: 'var(--hf-text-primary)' }}>
                            {clamped}%
                        </span>
                    )}
                </div>
            )}
            <div
                className="hf-progress-track"
                role="progressbar"
                aria-label={label}
                aria-valuenow={clamped}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div className="hf-progress-fill" style={{ width: `${clamped}%` }} />
            </div>
        </div>
    );
};

export interface ProgressRingProps {
    value: number;
    size?: number;
    strokeWidth?: number;
    label?: string;
    sublabel?: string;
}

/**
 * Circular SVG progress ring aligned to --hf-accent and --hf-border-subtle.
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({
    value,
    size = 76,
    strokeWidth = 6,
    label,
    sublabel,
}) => {
    const pct = Math.min(100, Math.max(0, Math.round(value)));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;

    return (
        <div
            className="hf-ring-wrap"
            style={{ width: size, height: size }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={sublabel ? `${sublabel}: ${pct}%` : `Progress: ${pct}%`}
        >
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--hf-border-subtle)"
                    strokeWidth={strokeWidth}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--hf-accent)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset var(--hf-dur-slow) var(--hf-ease-editorial)' }}
                />
            </svg>
            <div className="hf-ring-center">
                <span className="hf-mono text-sm font-semibold" style={{ color: 'var(--hf-text-primary)' }}>
                    {label ?? `${pct}%`}
                </span>
                {sublabel && (
                    <span
                        className="hf-mono uppercase"
                        style={{
                            fontSize: '0.6875rem',
                            color: 'var(--hf-text-muted)',
                            letterSpacing: '0.04em',
                        }}
                    >
                        {sublabel}
                    </span>
                )}
            </div>
        </div>
    );
};

