import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, AlertCircle, ArrowRight, Zap, TrendingUp, Users } from 'lucide-react';
import GoogleSignInButton from '../components/GoogleSignInButton';
import AuthFormInput from '../components/AuthFormInput';
import AuthLayout from '../components/AuthLayout';

const BRAND_FEATURES = [
    { icon: Zap, label: '10,000+ active users' },
    { icon: TrendingUp, label: 'Streak tracking built-in' },
    { icon: Users, label: 'Community goals & challenges' },
];

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Incorrect email or password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = (token: string) => {
        localStorage.setItem('token', token);
        navigate('/dashboard');
    };

    const handleGoogleError = () =>
        setError('Google sign-in failed. Please try again.');

    return (
        <AuthLayout animationKey="login">
            <div className="auth-card auth-fade-in">

                {/* ══ LEFT — Brand panel ══ */}
                <div className="auth-panel-brand" aria-hidden="true">

                    {/* Soft glow blobs */}
                    <div
                        className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full opacity-25 blur-3xl"
                        style={{ background: 'radial-gradient(circle, #86efac, transparent)' }}
                    />
                    <div
                        className="pointer-events-none absolute -bottom-10 -right-10 w-52 h-52 rounded-full opacity-20 blur-3xl"
                        style={{ background: 'radial-gradient(circle, #4ade80, transparent)' }}
                    />

                    {/* Illustration */}
                    <div className="w-full max-w-[196px] relative z-10">
                        <dotlottie-player
                            src="/Profile.json"
                            background="transparent"
                            speed="1"
                            style={{ width: '100%', height: 'auto' }}
                            loop
                            autoplay
                        />
                    </div>

                    {/* Copy */}
                    <div className="text-center mt-8 relative z-10 px-3">
                        <h2
                            className="text-[22px] font-semibold tracking-tight leading-snug mb-2.5"
                            style={{ color: 'var(--auth-brand-text)' }}
                        >
                            Master Your Habits
                        </h2>
                        <p
                            className="text-[14px] leading-relaxed mb-7"
                            style={{ color: 'var(--auth-brand-sub)' }}
                        >
                            Build consistency, track streaks, and become the best version of yourself.
                        </p>

                        {/* Feature pills */}
                        <div className="flex flex-col gap-2.5">
                            {BRAND_FEATURES.map(({ icon: Icon, label }) => (
                                <span key={label} className="auth-brand-badge">
                                    <Icon className="w-3.5 h-3.5 opacity-80" />
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ══ RIGHT — Form panel ══ */}
                <div className="auth-panel-form">
                    <div className="max-w-[360px] mx-auto w-full">

                        {/* Heading */}
                        <div className="mb-7">
                            <h1
                                className="text-[30px] font-semibold tracking-tight mb-1.5 leading-tight"
                                style={{ color: 'var(--auth-form-text)' }}
                            >
                                Welcome{' '}
                                <span style={{ color: 'var(--auth-primary)' }}>Back</span>
                            </h1>
                            <p className="text-[15px]" style={{ color: 'var(--auth-form-sub)' }}>
                                Sign in to continue your streak journey.
                            </p>
                        </div>

                        {/* Global error */}
                        {error && (
                            <div className="auth-error mb-5" role="alert">
                                <AlertCircle
                                    className="w-4 h-4 flex-shrink-0 mt-px"
                                    style={{ color: 'var(--auth-error-icon)' }}
                                    aria-hidden="true"
                                />
                                <p className="auth-error-text">{error}</p>
                            </div>
                        )}

                        {/* Google SSO */}
                        <GoogleSignInButton
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                        />

                        {/* Divider */}
                        <div className="flex items-center gap-3 my-5">
                            <div className="flex-grow h-px" style={{ background: 'var(--auth-divider-border)' }} />
                            <span
                                className="text-[11px] font-medium uppercase tracking-wider"
                                style={{ color: 'var(--auth-divider-text)' }}
                            >
                                or with email
                            </span>
                            <div className="flex-grow h-px" style={{ background: 'var(--auth-divider-border)' }} />
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                            <AuthFormInput
                                label="Email address"
                                icon={Mail}
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@company.com"
                                autoComplete="email"
                                required
                            />

                            <div>
                                <AuthFormInput
                                    label="Password"
                                    icon={Lock}
                                    id="login-password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    required
                                />
                                {/* Forgot password — sits right below the field */}
                                <div className="flex justify-end mt-1.5">
                                    <Link
                                        to="/forgot-password"
                                        className="text-[12px] font-medium transition-colors duration-200"
                                        style={{ color: 'var(--auth-link)' }}
                                        onMouseOver={(e) => (e.currentTarget.style.color = 'var(--auth-link-hover)')}
                                        onMouseOut={(e) => (e.currentTarget.style.color = 'var(--auth-link)')}
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                            </div>

                            {/* CTA */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="auth-btn-primary"
                                aria-busy={loading}
                            >
                                {loading ? (
                                    <span
                                        className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"
                                        aria-label="Signing in…"
                                    />
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Footer */}
                        <p
                            className="mt-6 text-center text-[13px]"
                            style={{ color: 'var(--auth-footer-text)' }}
                        >
                            Don't have an account?{' '}
                            <Link
                                to="/signup"
                                className="font-semibold underline underline-offset-2 transition-colors duration-200"
                                style={{ color: 'var(--auth-link)' }}
                                onMouseOver={(e) => (e.currentTarget.style.color = 'var(--auth-link-hover)')}
                                onMouseOut={(e) => (e.currentTarget.style.color = 'var(--auth-link)')}
                            >
                                Create account
                            </Link>
                        </p>

                    </div>
                </div>

            </div>
        </AuthLayout>
    );
}
