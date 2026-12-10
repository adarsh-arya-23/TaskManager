import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type BrandSurface = 'auto' | 'light' | 'dark' | 'sidebar' | 'mono';
export type BrandSize = 'sm' | 'md' | 'lg';

export interface HabitFlowLogoProps {
    variant?: 'horizontal' | 'symbol';
    surface?: BrandSurface;
    size?: BrandSize;
    contained?: boolean;
    animated?: boolean;
    tagline?: string;
    className?: string;
}

const TILE_SIZES: Record<BrandSize, number> = {
    sm: 28,
    md: 32,
    lg: 38,
};

const MARK_SIZES: Record<BrandSize, number> = {
    sm: 18,
    md: 21,
    lg: 25,
};

const WORDMARK_SIZES: Record<BrandSize, string> = {
    sm: '1.02rem',
    md: '1.15rem',
    lg: '1.35rem',
};

const BRAND_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Official HabitFlow Identity Component — "Convergent Keystone H" symbol + editorial wordmark.
 * Consolidates all brand marks across Landing, Auth, AppShell sidebar/mobile bar, and badges.
 */
export const HabitFlowLogo: React.FC<HabitFlowLogoProps> = ({
    variant = 'horizontal',
    surface = 'auto',
    size = 'md',
    contained = true,
    animated = false,
    tagline,
    className = '',
}) => {
    const shouldReduceMotion = useReducedMotion();
    const shouldAnimate = animated && !shouldReduceMotion;

    const tileSize = TILE_SIZES[size];
    const svgSize = contained ? Math.round(tileSize * 0.68) : MARK_SIZES[size];

    // Color assignments per surface ensuring high WCAG contrast at 16px+
    const markColors = (() => {
        if (surface === 'mono') {
            return {
                left: 'currentColor',
                bridge: 'currentColor',
                right: 'currentColor',
            };
        }
        if (contained) {
            return {
                left: '#FFFFFF',
                bridge: '#6EE7B7',
                right: '#A7F3D0',
            };
        }
        if (surface === 'light') {
            return {
                left: '#052E16',
                bridge: '#047857',
                right: '#10B981',
            };
        }
        return {
            left: '#F0FDF4',
            bridge: '#10B981',
            right: '#34D399',
        };
    })();

    const textPrimaryColor =
        surface === 'mono'
            ? 'currentColor'
            : surface === 'sidebar' || surface === 'dark'
            ? '#FFFFFF'
            : surface === 'light'
            ? '#052E16'
            : 'var(--hf-text-primary, currentColor)';

    const textAccentColor =
        surface === 'mono'
            ? 'currentColor'
            : surface === 'sidebar'
            ? '#6EE7B7'
            : surface === 'dark'
            ? '#34D399'
            : surface === 'light'
            ? '#047857'
            : 'var(--hf-accent-text, #10B981)';

    const tileStyle: React.CSSProperties | undefined = contained
        ? {
              width: tileSize,
              height: tileSize,
              borderRadius: size === 'sm' ? 8 : size === 'lg' ? 11 : 9,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              background:
                  surface === 'mono'
                      ? 'currentColor'
                      : 'linear-gradient(145deg, #065F46 0%, #047857 58%, #052E16 100%)',
              border:
                  surface === 'mono'
                      ? 'none'
                      : '1px solid rgba(167, 243, 208, 0.28)',
              boxShadow:
                  surface === 'mono' ? undefined : '0 4px 12px rgba(4, 120, 87, 0.28)',
          }
        : undefined;

    const svgElement = (
        <svg
            width={svgSize}
            height={svgSize}
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            style={{ display: 'block', flexShrink: 0 }}
        >
            {/* Left Foundation Pillar */}
            <motion.rect
                x="5.5"
                y="8.5"
                width="5.5"
                height="18"
                rx="2.75"
                fill={markColors.left}
                initial={shouldAnimate ? { opacity: 0, y: 3 } : false}
                animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
                transition={
                    shouldAnimate ? { duration: 0.22, ease: BRAND_EASE } : undefined
                }
            />
            {/* Ascending Bridge + Tall Right Pillar */}
            <motion.g
                initial={shouldAnimate ? { opacity: 0, y: 4 } : false}
                animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
                transition={
                    shouldAnimate
                        ? { duration: 0.26, delay: 0.08, ease: BRAND_EASE }
                        : undefined
                }
            >
                <path
                    d="M9.2 15.8C13.6 15.8 16.5 12.2 22.3 12.2V16.6C17.2 16.6 14.3 20.2 9.2 20.2Z"
                    fill={markColors.bridge}
                />
                <rect
                    x="21"
                    y="5"
                    width="5.5"
                    height="21.5"
                    rx="2.75"
                    fill={markColors.right}
                />
            </motion.g>
        </svg>
    );

    return (
        <span
            className={className}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: size === 'sm' ? 8 : 10,
                lineHeight: 1,
                minWidth: 0,
            }}
        >
            {contained ? <span style={tileStyle}>{svgElement}</span> : svgElement}

            {variant === 'horizontal' && (
                <motion.span
                    initial={shouldAnimate ? { opacity: 0, x: -3 } : false}
                    animate={shouldAnimate ? { opacity: 1, x: 0 } : undefined}
                    transition={
                        shouldAnimate
                            ? { duration: 0.24, delay: 0.14, ease: BRAND_EASE }
                            : undefined
                    }
                    style={{
                        display: 'inline-flex',
                        flexDirection: 'column',
                        minWidth: 0,
                    }}
                >
                    <span
                        style={{
                            fontFamily:
                                "var(--hf-font-display, 'Playfair Display', Georgia, serif)",
                            fontSize: WORDMARK_SIZES[size],
                            fontWeight: 600,
                            letterSpacing: '-0.025em',
                            lineHeight: 1.05,
                            color: textPrimaryColor,
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Habit
                        <span
                            style={{
                                fontStyle: 'italic',
                                fontWeight: 500,
                                color: textAccentColor,
                            }}
                        >
                            Flow
                        </span>
                    </span>

                    {tagline && (
                        <span
                            style={{
                                fontFamily:
                                    'var(--hf-font-mono, ui-monospace, monospace)',
                                fontSize: '0.6875rem',
                                fontWeight: 500,
                                letterSpacing: '0.06em',
                                textTransform: 'uppercase',
                                color: 'var(--hf-text-on-sidebar-muted, rgba(209,250,229,0.72))',
                                marginTop: 2,
                            }}
                        >
                            {tagline}
                        </span>
                    )}
                </motion.span>
            )}
        </span>
    );
};

