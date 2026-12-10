import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type MascotExpression =
    | 'welcome'
    | 'idle'
    | 'looking'
    | 'typing'
    | 'password'
    | 'passwordVisible'
    | 'loading'
    | 'success'
    | 'celebrating'
    | 'error';

export interface HabitFlowMascotProps {
    expression: MascotExpression;
    caption?: string;
    compact?: boolean;
}

const SPRING_SOFT = {
    type: 'spring' as const,
    stiffness: 240,
    damping: 22,
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * The HabitFlow Companion — an original botanical sprout & organic emerald pebble character.
 * Expresses real form, validation, password-privacy, and auth states cleanly via Framer Motion.
 * Marked decorative for screen readers so visitors interact smoothly with auth controls.
 */
export const HabitFlowMascot: React.FC<HabitFlowMascotProps> = ({
    expression,
    caption,
    compact = false,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const uid = useId().replace(/:/g, '');

    const bodyGradId = `hf-m-body-${uid}`;
    const rimGradId = `hf-m-rim-${uid}`;
    const leafGradId = `hf-m-leaf-${uid}`;
    const haloGradId = `hf-m-halo-${uid}`;

    const isPasswordCovered = expression === 'password';
    const isPeeking = expression === 'passwordVisible';
    const isHappy = expression === 'success' || expression === 'celebrating';
    const isLooking = expression === 'looking' || expression === 'typing';
    const isError = expression === 'error';
    const isLoading = expression === 'loading';
    const isWelcome = expression === 'welcome';

    const bodyAnimate = shouldReduceMotion
        ? { y: 0, rotate: 0, scale: 1 }
        : expression === 'celebrating'
        ? { y: [0, -7, 0], rotate: [0, -2, 2, 0], scale: 1.03 }
        : expression === 'loading'
        ? { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] }
        : expression === 'typing'
        ? { y: [0, -2, 0], rotate: 1.5 }
        : expression === 'looking'
        ? { y: 0, rotate: 2 }
        : expression === 'error'
        ? { y: 1, rotate: -2 }
        : { y: [0, -3, 0], rotate: 0 };

    const bodyTransition = shouldReduceMotion
        ? { duration: 0 }
        : expression === 'loading'
        ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' as const }
        : expression === 'idle' || expression === 'welcome'
        ? { duration: 3.8, repeat: Infinity, ease: 'easeInOut' as const }
        : { duration: 0.35, ease: EASE_OUT };

    const sproutAnimate = shouldReduceMotion
        ? { rotate: 0, scale: 1 }
        : isHappy
        ? { rotate: [0, 5, -4, 0], scale: 1.08 }
        : isPeeking
        ? { rotate: 8, scale: 1.02 }
        : isPasswordCovered
        ? { rotate: -5, scale: 0.96 }
        : isError
        ? { rotate: -9, scale: 0.95 }
        : isWelcome
        ? { rotate: [0, 4, 0] }
        : { rotate: 0, scale: 1 };

    const leftHandPos = isPasswordCovered
        ? { x: 23, y: -33, rotate: 16 }
        : isPeeking
        ? { x: 23, y: -33, rotate: 12 }
        : isWelcome || expression === 'celebrating'
        ? { x: -4, y: -12, rotate: -14 }
        : { x: 0, y: 0, rotate: 0 };

    const rightHandPos = isPasswordCovered
        ? { x: -23, y: -33, rotate: -16 }
        : isPeeking
        ? { x: -10, y: -8, rotate: -8 }
        : expression === 'celebrating'
        ? { x: 4, y: -14, rotate: 16 }
        : { x: 0, y: 0, rotate: 0 };

    const pupilOffset = isLooking
        ? { x: 3.5, y: 1 }
        : isPeeking
        ? { x: 2.5, y: -1.5 }
        : isError
        ? { x: 0, y: 2 }
        : isLoading
        ? { x: 0, y: -2 }
        : { x: 0, y: 0 };

    return (
        <div
            className={`hf-mascot-wrap ${compact ? 'hf-mascot-wrap--compact' : ''}`}
            data-expression={expression}
            aria-hidden="true"
        >
            <div className="hf-mascot-stage">
                <svg
                    viewBox="0 0 180 180"
                    className="hf-mascot-svg"
                    focusable="false"
                >
                    <defs>
                        <radialGradient id={haloGradId} cx="50%" cy="52%" r="48%">
                            <stop offset="0%" stopColor="#34D399" stopOpacity={isHappy ? '0.38' : isLoading ? '0.3' : '0.18'} />
                            <stop offset="70%" stopColor="#10B981" stopOpacity="0.06" />
                            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                        </radialGradient>

                        <radialGradient id={bodyGradId} cx="36%" cy="32%" r="68%">
                            <stop offset="0%" stopColor="#6EE7B7" />
                            <stop offset="40%" stopColor="#10B981" />
                            <stop offset="78%" stopColor="#047857" />
                            <stop offset="100%" stopColor="#052E16" />
                        </radialGradient>

                        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#D1FAE5" stopOpacity="0.65" />
                            <stop offset="55%" stopColor="#34D399" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="#052E16" stopOpacity="0.35" />
                        </linearGradient>

                        <linearGradient id={leafGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#A7F3D0" />
                            <stop offset="50%" stopColor="#34D399" />
                            <stop offset="100%" stopColor="#047857" />
                        </linearGradient>
                    </defs>

                    {/* Atmospheric Halo & Ground Shadow */}
                    <circle cx="90" cy="94" r="76" fill={`url(#${haloGradId})`} />
                    <ellipse
                        cx="90"
                        cy="158"
                        rx={expression === 'celebrating' ? 38 : 46}
                        ry="8"
                        fill="#022C22"
                        opacity="0.45"
                    />

                    {/* Main Animated Companion Group */}
                    <motion.g
                        animate={bodyAnimate}
                        transition={bodyTransition}
                        style={{ originX: '90px', originY: '115px' }}
                    >
                        {/* Crown Botanical Sprout */}
                        <motion.g
                            animate={sproutAnimate}
                            transition={shouldReduceMotion ? { duration: 0 } : SPRING_SOFT}
                            style={{ originX: '90px', originY: '56px' }}
                        >
                            {/* Stem */}
                            <path
                                d="M90 58 C90 47, 88 38, 92 29"
                                fill="none"
                                stroke="#065F46"
                                strokeWidth="4.2"
                                strokeLinecap="round"
                            />
                            <path
                                d="M90 58 C90 47, 88 38, 92 29"
                                fill="none"
                                stroke="#34D399"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                            />

                            {/* Left tender leaf */}
                            <path
                                d="M89 43 C77 41, 69 32, 71 25 C79 25, 87 32, 89 43 Z"
                                fill={`url(#${leafGradId})`}
                                stroke="#065F46"
                                strokeWidth="1.2"
                            />
                            {/* Right primary leaf */}
                            <path
                                d="M91 34 C99 20, 114 18, 119 25 C115 34, 102 39, 91 34 Z"
                                fill={`url(#${leafGradId})`}
                                stroke="#065F46"
                                strokeWidth="1.2"
                            />
                            <path
                                d="M93 33 C101 29, 109 27, 114 25"
                                fill="none"
                                stroke="#D1FAE5"
                                strokeWidth="1.1"
                                strokeLinecap="round"
                                opacity="0.7"
                            />
                        </motion.g>

                        {/* Organic Pebble Body */}
                        <path
                            d="M42 110 C41 78, 61 54, 90 54 C119 54, 139 77, 138 110 C137 136, 118 151, 90 151 C62 151, 43 136, 42 110 Z"
                            fill={`url(#${bodyGradId})`}
                            stroke={`url(#${rimGradId})`}
                            strokeWidth="2"
                        />

                        {/* Mineral Highlight Sheen */}
                        <path
                            d="M55 88 C60 72, 72 64, 86 63"
                            fill="none"
                            stroke="#D1FAE5"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            opacity="0.45"
                        />
                        {/* Mineral Flecks */}
                        <circle cx="122" cy="128" r="2.1" fill="#A7F3D0" opacity="0.28" />
                        <circle cx="115" cy="135" r="1.3" fill="#A7F3D0" opacity="0.22" />

                        {/* Facial Features */}
                        <g>
                            {/* Soft Cheeks on Happy / Welcome */}
                            {(isHappy || isWelcome) && (
                                <>
                                    <ellipse cx="60" cy="112" rx="6" ry="3.2" fill="#A7F3D0" opacity="0.38" />
                                    <ellipse cx="120" cy="112" rx="6" ry="3.2" fill="#A7F3D0" opacity="0.38" />
                                </>
                            )}

                            {/* Left Eye */}
                            {isHappy ? (
                                <path
                                    d="M64 101 Q71 93 78 101"
                                    fill="none"
                                    stroke="#052E16"
                                    strokeWidth="3.2"
                                    strokeLinecap="round"
                                />
                            ) : isPasswordCovered ? (
                                <path
                                    d="M64 101 Q71 105 78 101"
                                    fill="none"
                                    stroke="#052E16"
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                />
                            ) : (
                                <g>
                                    {isError && (
                                        <path
                                            d="M63 92 Q70 89 77 93"
                                            fill="none"
                                            stroke="#052E16"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                        />
                                    )}
                                    <ellipse cx="71" cy="100" rx="6.6" ry="7.4" fill="#052E16" />
                                    <motion.g
                                        animate={pupilOffset}
                                        transition={shouldReduceMotion ? { duration: 0 } : SPRING_SOFT}
                                    >
                                        <circle cx="72.5" cy="97.5" r="2.3" fill="#FFFFFF" />
                                        <circle cx="69.5" cy="102" r="1.1" fill="#A7F3D0" opacity="0.85" />
                                    </motion.g>
                                </g>
                            )}

                            {/* Right Eye */}
                            {isHappy ? (
                                <path
                                    d="M102 101 Q109 93 116 101"
                                    fill="none"
                                    stroke="#052E16"
                                    strokeWidth="3.2"
                                    strokeLinecap="round"
                                />
                            ) : isPasswordCovered ? (
                                <path
                                    d="M102 101 Q109 105 116 101"
                                    fill="none"
                                    stroke="#052E16"
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                />
                            ) : (
                                <g>
                                    {(isError || isPeeking) && (
                                        <path
                                            d={isPeeking ? 'M102 90 Q109 86 117 90' : 'M103 93 Q110 89 117 92'}
                                            fill="none"
                                            stroke="#052E16"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                        />
                                    )}
                                    <ellipse
                                        cx="109"
                                        cy="100"
                                        rx={isPeeking ? 7.2 : 6.6}
                                        ry={isPeeking ? 8.1 : 7.4}
                                        fill="#052E16"
                                    />
                                    <motion.g
                                        animate={pupilOffset}
                                        transition={shouldReduceMotion ? { duration: 0 } : SPRING_SOFT}
                                    >
                                        <circle cx="110.5" cy="97.5" r="2.4" fill="#FFFFFF" />
                                        <circle cx="107.5" cy="102" r="1.1" fill="#A7F3D0" opacity="0.85" />
                                    </motion.g>
                                </g>
                            )}

                            {/* Subtle Mouth */}
                            {isHappy ? (
                                <path
                                    d="M81 114 Q90 123 99 114"
                                    fill="none"
                                    stroke="#052E16"
                                    strokeWidth="2.6"
                                    strokeLinecap="round"
                                />
                            ) : isError ? (
                                <path
                                    d="M83 118 Q90 113 97 118"
                                    fill="none"
                                    stroke="#052E16"
                                    strokeWidth="2.3"
                                    strokeLinecap="round"
                                />
                            ) : isPeeking ? (
                                <circle cx="90" cy="116" r="2.6" fill="#052E16" />
                            ) : (
                                <path
                                    d="M84 114 Q90 118.5 96 114"
                                    fill="none"
                                    stroke="#052E16"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                />
                            )}
                        </g>

                        {/* Articulated Pebble Hands */}
                        <motion.g
                            animate={leftHandPos}
                            transition={shouldReduceMotion ? { duration: 0 } : SPRING_SOFT}
                            style={{ originX: '48px', originY: '132px' }}
                        >
                            <ellipse
                                cx="48"
                                cy="133"
                                rx="11"
                                ry="8.5"
                                fill="#065F46"
                                stroke="#6EE7B7"
                                strokeWidth="1.4"
                            />
                        </motion.g>

                        <motion.g
                            animate={rightHandPos}
                            transition={shouldReduceMotion ? { duration: 0 } : SPRING_SOFT}
                            style={{ originX: '132px', originY: '132px' }}
                        >
                            <ellipse
                                cx="132"
                                cy="133"
                                rx="11"
                                ry="8.5"
                                fill="#065F46"
                                stroke="#6EE7B7"
                                strokeWidth="1.4"
                            />
                        </motion.g>
                    </motion.g>

                    {/* Celebratory Botanical Sparkles */}
                    {isHappy && !shouldReduceMotion && (
                        <g fill="#A7F3D0">
                            <motion.circle
                                cx="44"
                                cy="54"
                                r="3"
                                animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
                                transition={{ duration: 1.8, repeat: Infinity }}
                            />
                            <motion.circle
                                cx="136"
                                cy="48"
                                r="2.5"
                                animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4] }}
                                transition={{ duration: 2.1, repeat: Infinity, delay: 0.3 }}
                            />
                        </g>
                    )}
                </svg>
            </div>

            {caption && <p className="hf-mascot-caption">{caption}</p>}
        </div>
    );
};
