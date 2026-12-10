import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
    LayoutDashboard,
    LogOut,
    Menu,
    PanelLeftClose,
    PanelLeftOpen,
    Shield,
    Trophy,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { trapTabFocus } from '../../utils/focusTrap';
import ThemeToggle from '../ThemeToggle';
import { HabitFlowLogo } from '../brand/HabitFlowLogo';
import { Badge, Tooltip } from '../ui';

interface NavDestination {
    to: string;
    label: string;
    icon: LucideIcon;
    isActiveMatch: (pathname: string) => boolean;
}

const BASE_NAV_ITEMS: NavDestination[] = [
    {
        to: '/dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        isActiveMatch: (p) => p === '/dashboard' || p.startsWith('/habit/'),
    },
    {
        to: '/achievements',
        label: 'Achievements',
        icon: Trophy,
        isActiveMatch: (p) => p === '/achievements',
    },
];

interface AppShellProps {
    pageLabel?: string;
    children: React.ReactNode;
}

const DRAWER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Unified Authenticated Application Shell & Navigation.
 * - Desktop (>=1024px): Persistent 256px forest-green sidebar (collapsible to 76px).
 * - Tablet (768px-1023px): Compact 76px icon rail with accessible expand/collapse overlay.
 * - Mobile (320px-767px): Sticky 56px top bar + accessible slide-over navigation drawer.
 */
export default function AppShell({ pageLabel = 'Workspace', children }: AppShellProps) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();

    const [tabletExpanded, setTabletExpanded] = useState(false);
    const [desktopCollapsed, setDesktopCollapsed] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const [isTabletRange, setIsTabletRange] = useState(false);

    const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);
    const drawerRef = useRef<HTMLElement>(null);
    const drawerCloseBtnRef = useRef<HTMLButtonElement>(null);

    const navItems: NavDestination[] = user?.role === 'admin'
        ? [
              ...BASE_NAV_ITEMS,
              {
                  to: '/admin',
                  label: 'Admin Panel',
                  icon: Shield,
                  isActiveMatch: (p) => p === '/admin',
              },
          ]
        : BASE_NAV_ITEMS;

    // Track tablet breakpoint (768px - 1023px)
    useEffect(() => {
        const mq = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');
        const update = () => {
            setIsTabletRange(mq.matches);
            if (!mq.matches) setTabletExpanded(false);
        };
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    // Automatically close mobile drawer and tablet overlay on route changes
    useEffect(() => {
        setMobileDrawerOpen(false);
        setTabletExpanded(false);
    }, [location.pathname]);

    // Lock body scroll & bind Escape + focus trap when mobile drawer or tablet overlay is open
    useEffect(() => {
        const overlayOpen = mobileDrawerOpen || (isTabletRange && tabletExpanded);
        if (!overlayOpen) return;

        const prevOverflow = document.body.style.overflow;
        if (mobileDrawerOpen) {
            document.body.style.overflow = 'hidden';
            window.setTimeout(() => {
                drawerCloseBtnRef.current?.focus();
            }, 0);
        }

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (mobileDrawerOpen) {
                    setMobileDrawerOpen(false);
                    mobileMenuBtnRef.current?.focus();
                } else if (tabletExpanded) {
                    setTabletExpanded(false);
                }
                return;
            }
            if (mobileDrawerOpen) {
                trapTabFocus(drawerRef.current, e);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [mobileDrawerOpen, isTabletRange, tabletExpanded]);

    const handleSignOut = () => {
        setMobileDrawerOpen(false);
        setTabletExpanded(false);
        logout();
        navigate('/login');
    };

    const isSidebarCompact = isTabletRange ? !tabletExpanded : desktopCollapsed;
    const isTabletOverlay = isTabletRange && tabletExpanded;

    const userInitial = user?.username?.charAt(0).toUpperCase() ?? 'H';
    const userLevel = user?.level ?? 1;
    const userXP = user?.totalXP ?? 0;
    // Match Dashboard.tsx existing level progress display without altering XP calculations
    const levelBaseXP = (Math.max(userLevel, 1) - 1) * 100;
    const levelTargetXP = Math.max(userLevel, 1) * 100;
    const xpBarPct = Math.min(100, Math.max(0, Math.round(((userXP - levelBaseXP) / levelTargetXP) * 100)));

    const toggleDesktopOrTabletSidebar = () => {
        if (isTabletRange) {
            setTabletExpanded((prev) => !prev);
        } else {
            setDesktopCollapsed((prev) => !prev);
        }
    };

    const renderSidebarInner = (isMobileDrawer: boolean) => {
        const showFullText = isMobileDrawer || !isSidebarCompact;

        return (
            <>
                {/* Brand & Collapse/Close Control */}
                <div className="hf-sidebar-top">
                    <Link
                        to="/dashboard"
                        className="hf-sidebar-brand"
                        aria-label="HabitFlow Dashboard"
                    >
                        <HabitFlowLogo
                            variant={showFullText ? 'horizontal' : 'symbol'}
                            surface="sidebar"
                            size="md"
                            tagline={showFullText ? 'Workspace' : undefined}
                        />
                    </Link>

                    {isMobileDrawer ? (
                        <button
                            ref={drawerCloseBtnRef}
                            type="button"
                            className="hf-collapse-btn"
                            style={{ width: 44, height: 44 }}
                            aria-label="Close navigation menu"
                            onClick={() => {
                                setMobileDrawerOpen(false);
                                mobileMenuBtnRef.current?.focus();
                            }}
                        >
                            <X className="w-5 h-5" strokeWidth={1.9} aria-hidden="true" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="hf-collapse-btn"
                            aria-label={isSidebarCompact ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'}
                            aria-expanded={!isSidebarCompact}
                            onClick={toggleDesktopOrTabletSidebar}
                        >
                            {isSidebarCompact ? (
                                <PanelLeftOpen className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                            ) : (
                                <PanelLeftClose className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                            )}
                        </button>
                    )}
                </div>

                {/* Primary Workspace Navigation */}
                {showFullText && <p className="hf-nav-section-label">Navigation</p>}
                <nav aria-label="Workspace navigation" className="hf-nav-list">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = item.isActiveMatch(location.pathname);

                        const linkNode = (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                aria-current={active ? 'page' : undefined}
                                aria-label={!showFullText ? item.label : undefined}
                                className={`hf-nav-item ${active ? 'hf-nav-item--active' : ''}`}
                            >
                                <Icon className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.85} aria-hidden="true" />
                                {showFullText && <span>{item.label}</span>}
                            </NavLink>
                        );

                        if (!showFullText) {
                            return (
                                <Tooltip key={item.to} content={item.label}>
                                    {linkNode}
                                </Tooltip>
                            );
                        }

                        return linkNode;
                    })}
                </nav>

                {/* Profile / Account Summary */}
                <div className="hf-profile-card" aria-label="Account summary">
                    <div className="hf-profile-row">
                        <span className="hf-avatar-badge" aria-hidden="true">
                            {userInitial}
                        </span>
                        {showFullText && (
                            <div className="hf-profile-meta">
                                <div className="flex items-center gap-1.5">
                                    <p className="hf-profile-name">{user?.username || 'Habit Builder'}</p>
                                    {user?.role === 'admin' && (
                                        <Badge variant="accent" style={{ minHeight: 18, padding: '1px 6px', fontSize: '0.6875rem' }}>
                                            Admin
                                        </Badge>
                                    )}
                                </div>
                                <p className="hf-profile-level">
                                    Lv.{userLevel} · {userXP} XP
                                </p>
                            </div>
                        )}
                    </div>

                    {showFullText && (
                        <div className="hf-profile-xp-bar">
                            <div
                                className="hf-profile-track"
                                role="progressbar"
                                aria-label={`Level ${userLevel} progress`}
                                aria-valuenow={xpBarPct}
                                aria-valuemin={0}
                                aria-valuemax={100}
                            >
                                <div className="hf-profile-fill" style={{ width: `${xpBarPct}%` }} />
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Actions: Theme Switch & Sign Out */}
                <div className="hf-sidebar-footer">
                    {!showFullText ? (
                        <Tooltip content="Switch theme">
                            <span>
                                <ThemeToggle variant="sidebar" showLabel={false} />
                            </span>
                        </Tooltip>
                    ) : (
                        <ThemeToggle variant="sidebar" showLabel />
                    )}

                    {!showFullText ? (
                        <Tooltip content="Sign out">
                            <button
                                type="button"
                                onClick={handleSignOut}
                                className="hf-sidebar-action hf-sidebar-action--danger"
                                aria-label="Sign out"
                            >
                                <LogOut className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.85} aria-hidden="true" />
                            </button>
                        </Tooltip>
                    ) : (
                        <button
                            type="button"
                            onClick={handleSignOut}
                            className="hf-sidebar-action hf-sidebar-action--danger"
                        >
                            <LogOut className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.85} aria-hidden="true" />
                            <span>Sign out</span>
                        </button>
                    )}
                </div>
            </>
        );
    };

    return (
        <div className="hf-shell">
            <a href="#hf-main-region" className="hf-shell-skip">
                Skip to workspace content
            </a>

            {/* Tablet Overlay Backdrop */}
            {isTabletOverlay && (
                <div
                    className="hf-sidebar-backdrop"
                    aria-hidden="true"
                    onClick={() => setTabletExpanded(false)}
                />
            )}

            {/* Desktop & Tablet Sidebar */}
            <aside
                aria-label="Application navigation"
                className={[
                    'hf-sidebar',
                    isSidebarCompact ? 'hf-sidebar--compact' : '',
                    isTabletOverlay ? 'hf-sidebar--expanded-overlay' : '',
                ]
                    .filter(Boolean)
                    .join(' ')}
            >
                {renderSidebarInner(false)}
            </aside>

            {/* Right Column: Mobile Header + Page Content */}
            <div className="hf-shell-content">
                {/* Sticky Mobile Shell Header (320px - 767px) */}
                <header className="hf-mobile-bar">
                    <Link
                        to="/dashboard"
                        className="hf-mobile-brand"
                        aria-label="HabitFlow Dashboard"
                    >
                        <HabitFlowLogo variant="symbol" surface="sidebar" size="sm" />
                        <span className="hf-mobile-page-name">{pageLabel}</span>
                    </Link>

                    <div className="hf-mobile-bar-actions">
                        <ThemeToggle />
                        <button
                            ref={mobileMenuBtnRef}
                            type="button"
                            className="hf-mobile-menu-btn"
                            aria-label="Open navigation menu"
                            aria-expanded={mobileDrawerOpen}
                            aria-controls="hf-mobile-nav-drawer"
                            onClick={() => setMobileDrawerOpen(true)}
                        >
                            <Menu className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
                        </button>
                    </div>
                </header>

                {/* Mobile Slide-Over Navigation Drawer */}
                <AnimatePresence>
                    {mobileDrawerOpen && (
                        <>
                            <motion.div
                                className="hf-drawer-backdrop"
                                aria-hidden="true"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                                onClick={() => {
                                    setMobileDrawerOpen(false);
                                    mobileMenuBtnRef.current?.focus();
                                }}
                            />
                            <motion.aside
                                ref={drawerRef}
                                id="hf-mobile-nav-drawer"
                                role="dialog"
                                aria-modal="true"
                                aria-label="Workspace navigation drawer"
                                className="hf-drawer"
                                initial={shouldReduceMotion ? { opacity: 1 } : { x: '-100%' }}
                                animate={{ x: 0 }}
                                exit={shouldReduceMotion ? { opacity: 0 } : { x: '-100%' }}
                                transition={{
                                    duration: shouldReduceMotion ? 0 : 0.24,
                                    ease: DRAWER_EASE,
                                }}
                            >
                                {renderSidebarInner(true)}
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>

                {/* Preserved Page Content */}
                <div id="hf-main-region" className="hf-shell-main">
                    {children}
                </div>
            </div>
        </div>
    );
}
