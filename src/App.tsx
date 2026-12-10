import React, { Component, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2, RefreshCw } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const HabitDetail = lazy(() => import('./pages/HabitDetail'));
const Achievements = lazy(() => import('./pages/Achievements'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

/**
 * Lightweight, theme-aware route fallback styled with HabitFlow tokens.
 */
function RouteLoadingFallback() {
    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center gap-3 px-6"
            style={{ background: 'var(--hf-bg-canvas)', color: 'var(--hf-text-muted)' }}
            role="status"
            aria-live="polite"
        >
            <Loader2
                className="w-7 h-7 animate-spin"
                style={{ color: 'var(--hf-accent-text)' }}
                aria-hidden="true"
            />
            <span
                className="text-xs font-medium tracking-wide uppercase"
                style={{ fontFamily: 'var(--hf-font-mono)' }}
            >
                Loading HabitFlow...
            </span>
        </div>
    );
}

interface ErrorBoundaryState {
    hasError: boolean;
}

class RouteErrorBoundary extends Component<
    { children: React.ReactNode },
    ErrorBoundaryState
> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true };
    }

    componentDidCatch(error: Error) {
        console.error('Route rendering or chunk loading error:', error);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div
                    className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center"
                    style={{ background: 'var(--hf-bg-canvas)', color: 'var(--hf-text-primary)' }}
                    role="alert"
                >
                    <h1
                        className="text-2xl font-semibold"
                        style={{ fontFamily: 'var(--hf-font-display)' }}
                    >
                        Unable to load this view
                    </h1>
                    <p
                        className="text-sm max-w-md"
                        style={{ color: 'var(--hf-text-muted)' }}
                    >
                        A network hiccup or application error interrupted navigation. Reload to restore your workspace.
                    </p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="hf-btn hf-btn--primary hf-btn--pill"
                    >
                        <RefreshCw className="w-4 h-4" aria-hidden="true" />
                        <span>Reload Page</span>
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

// Protected Route Component
const ProtectedRoute = ({
    children,
    requireAdmin = false,
}: {
    children: React.ReactNode;
    requireAdmin?: boolean;
}) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <RouteLoadingFallback />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (requireAdmin && user.role !== 'admin') {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

// Public Route Component (redirect to dashboard if already logged in)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <RouteLoadingFallback />;
    }

    return !user ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

// Catch-all fallback avoiding blank pages on invalid paths
const UnknownRouteRedirect = () => {
    const { user, loading } = useAuth();
    if (loading) return <RouteLoadingFallback />;
    return <Navigate to={user ? '/dashboard' : '/'} replace />;
};

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    <RouteErrorBoundary>
                        <Suspense fallback={<RouteLoadingFallback />}>
                            <Routes>
                                <Route
                                    path="/"
                                    element={
                                        <PublicRoute>
                                            <Landing />
                                        </PublicRoute>
                                    }
                                />
                                <Route
                                    path="/login"
                                    element={
                                        <PublicRoute>
                                            <Login />
                                        </PublicRoute>
                                    }
                                />
                                <Route
                                    path="/signup"
                                    element={
                                        <PublicRoute>
                                            <Signup />
                                        </PublicRoute>
                                    }
                                />
                                <Route
                                    path="/dashboard"
                                    element={
                                        <ProtectedRoute>
                                            <Dashboard />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/habit/:habitId"
                                    element={
                                        <ProtectedRoute>
                                            <HabitDetail />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/achievements"
                                    element={
                                        <ProtectedRoute>
                                            <Achievements />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/admin"
                                    element={
                                        <ProtectedRoute requireAdmin>
                                            <AdminDashboard />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route path="*" element={<UnknownRouteRedirect />} />
                            </Routes>
                        </Suspense>
                    </RouteErrorBoundary>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
