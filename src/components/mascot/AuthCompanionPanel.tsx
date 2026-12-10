import React from 'react';
import { HabitFlowMascot, MascotExpression } from './HabitFlowMascot';

export interface AuthCompanionPanelProps {
    kicker: string;
    note: string;
    expression: MascotExpression;
    caption: string;
}

/**
 * Refined Deep Forest companion pane pairing The HabitFlow Companion with a concise
 * contextual note. Collapses cleanly into a compact top header on mobile (< 768px)
 * so authentication inputs remain immediately reachable above the fold.
 */
export const AuthCompanionPanel: React.FC<AuthCompanionPanelProps> = ({
    kicker,
    note,
    expression,
    caption,
}) => {
    return (
        <div className="hf-auth-companion-pane">
            {/* Subtle architectural contour arcs echoing the Landing Hero */}
            <svg
                className="hf-auth-orbital-bg"
                viewBox="0 0 420 560"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
            >
                <circle
                    cx="210"
                    cy="255"
                    r="128"
                    fill="none"
                    stroke="#D1FAE5"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                />
                <circle
                    cx="210"
                    cy="255"
                    r="204"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="0.9"
                />
                <circle
                    cx="210"
                    cy="255"
                    r="280"
                    fill="none"
                    stroke="#A7F3D0"
                    strokeWidth="0.7"
                    opacity="0.5"
                />
            </svg>

            <div className="hf-auth-brand-copy">
                <div className="hf-auth-companion-kicker">{kicker}</div>
                <p className="hf-mascot-mobile-caption" aria-hidden="true">
                    {caption}
                </p>
            </div>

            <div className="hidden md:flex justify-center">
                <HabitFlowMascot expression={expression} caption={caption} />
            </div>
            <div className="flex md:hidden justify-center">
                <HabitFlowMascot expression={expression} compact />
            </div>

            <p className="hf-auth-companion-sub">{note}</p>
        </div>
    );
};
