import React from 'react';

export type CardVariant = 'default' | 'interactive' | 'muted' | 'elevated';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: CardVariant;
}

/**
 * Unified HabitFlow surface container.
 */
export const Card: React.FC<CardProps> = ({
    variant = 'default',
    className = '',
    children,
    ...rest
}) => {
    const modifier = variant !== 'default' ? `hf-card--${variant}` : '';
    return (
        <div className={`hf-card ${modifier} ${className}`.trim()} {...rest}>
            {children}
        </div>
    );
};

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    icon?: React.ReactNode;
}

/**
 * Semantic status, streak, XP, or role pill using verified contrast pairings.
 */
export const Badge: React.FC<BadgeProps> = ({
    variant = 'neutral',
    icon,
    className = '',
    children,
    ...rest
}) => {
    return (
        <span className={`hf-badge hf-badge--${variant} ${className}`.trim()} {...rest}>
            {icon}
            {children}
        </span>
    );
};

