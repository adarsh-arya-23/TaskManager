import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, AlertCircle, ArrowRight, CheckCircle, Star, Shield } from 'lucide-react';
import AuthFormInput from '../components/AuthFormInput';
import AuthLayout from '../components/AuthLayout';

const BRAND_FEATURES = [
    { icon: CheckCircle, label: 'Free forever — no credit card' },
    { icon: Star, label: 'Habit streaks & achievements' },
    { icon: Shield, label: 'Private & secure by default' },
];

export default function Signup() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [globalError, setGlobalError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signup } = useAuth();
    const navigate = useNavigate();

    /* ── Client-side validation ──────────────────── */
    const validate = () => {
        const errors: Record<string, string> = {};
        if (!username.trim())
            errors.username = 'Full name is required.';
        if (!email.trim())
            errors.email = 'Email address is required.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            errors.email = 'Please enter a valid email address.';
        if (!password)
            errors.password = 'Password is required.';
        else if (password.length < 6)
            errors.password = 'Must be at least 6 characters.';
        if (!confirmPassword)
            errors.confirmPassword = 'Please confirm your password.';
        else if (password !== confirmPassword)
            errors.confirmPassword = 'Passwords do not match.';
        return errors;
    };

    const clearField = (field: string) =>
        setFieldErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setGlobalError('');

        const errors = validate();
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setLoading(true);
        try {
            await signup(username, email, password);
            navigate('/dashboard');
        } catch (err: any) {
            setGlobalError(err.response?.data?.message || 'Failed to create account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout animationKey="signup">
            <div className="auth-card auth-fade-in">

                {/* ══ LEFT — Brand panel ══ */}
                <div className="auth-panel-brand" aria-hidden="true">

                    {/* Soft glow blobs */}
                    <div
                        className="pointer-events-none absolute -top-16 -right-16 w-60 h-60 rounded-full opacity-25 blur-3xl"
                        style={{ background: 'radial-gradient(circle, #86efac, transparent)' }}
                    />
                    <div
                        className="pointer-events-none absolute bottom-8 -left-12 w-44 h-44 rounded-full opacity-20 blur-3xl"
                        style={{ background: 'radial-gradient(circle, #4ade80, transparent)' }}
                    />

                    {/* Illustration */}
                    <div className="w-full max-w-[196px] relative z-10">
                        <dotlottie-player
                            src="/Login.json"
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
                            Start Your Journey
                        </h2>
                        <p
                            className="text-[14px] leading-relaxed mb-7"
                            style={{ color: 'var(--auth-brand-sub)' }}
                        >
                            Join thousands building life-changing habits with HabitFlow.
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
                                Create{' '}
                                <span style={{ color: 'var(--auth-primary)' }}>Account</span>
                            </h1>
                            <p className="text-[15px]" style={{ color: 'var(--auth-form-sub)' }}>
                                Fill in your details to get started for free.
                            </p>
                        </div>

                        {/* Global error */}
                        {globalError && (
                            <div className="auth-error mb-5" role="alert">
                                <AlertCircle
                                    className="w-4 h-4 flex-shrink-0 mt-px"
                                    style={{ color: 'var(--auth-error-icon)' }}
                                    aria-hidden="true"
                                />
                                <p className="auth-error-text">{globalError}</p>
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                            <AuthFormInput
                                label="Full name"
                                icon={User}
                                id="signup-name"
                                type="text"
                                value={username}
                                onChange={(e) => { setUsername(e.target.value); clearField('username'); }}
                                placeholder="John Doe"
                                autoComplete="name"
                                error={fieldErrors.username}
                                required
                            />

                            <AuthFormInput
                                label="Email address"
                                icon={Mail}
                                id="signup-email"
                                type="email"
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); clearField('email'); }}
                                placeholder="name@example.com"
                                autoComplete="email"
                                error={fieldErrors.email}
                                required
                            />

                            <AuthFormInput
                                label="Password"
                                icon={Lock}
                                id="signup-password"
                                type="password"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); clearField('password'); }}
                                placeholder="Min. 6 characters"
                                autoComplete="new-password"
                                error={fieldErrors.password}
                                required
                            />

                            <AuthFormInput
                                label="Confirm password"
                                icon={Lock}
                                id="signup-confirm"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => { setConfirmPassword(e.target.value); clearField('confirmPassword'); }}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                error={fieldErrors.confirmPassword}
                                required
                            />

                            {/* CTA */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="auth-btn-primary mt-1"
                                aria-busy={loading}
                            >
                                {loading ? (
                                    <span
                                        className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"
                                        aria-label="Creating account…"
                                    />
                                ) : (
                                    <>
                                        Create Account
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
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                className="font-semibold underline underline-offset-2 transition-colors duration-200"
                                style={{ color: 'var(--auth-link)' }}
                                onMouseOver={(e) => (e.currentTarget.style.color = 'var(--auth-link-hover)')}
                                onMouseOut={(e) => (e.currentTarget.style.color = 'var(--auth-link)')}
                            >
                                Sign in
                            </Link>
                        </p>

                    </div>
                </div>

            </div>
        </AuthLayout>
    );
}
