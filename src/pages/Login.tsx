import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    AlertCircle,
    ArrowRight,
    Lock,
    Mail,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import GoogleSignInButton from '../components/GoogleSignInButton';
import AuthFormInput from '../components/AuthFormInput';
import AuthLayout from '../components/AuthLayout';
import { AuthCompanionPanel } from '../components/mascot/AuthCompanionPanel';
import { useAuthMascotState } from '../components/mascot/useAuthMascotState';
import { Button, Modal } from '../components/ui';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [succeeded, setSucceeded] = useState(false);
    const [showResetInfo, setShowResetInfo] = useState(false);

    const { login, establishSession } = useAuth();
    const navigate = useNavigate();

    const {
        expression,
        caption,
        handleFocusField,
        handleBlurField,
        notifyTyping,
        setPasswordVisibility,
    } = useAuthMascotState({
        mode: 'login',
        loading,
        succeeded,
        hasError: Boolean(error) || Object.keys(fieldErrors).length > 0,
    });

    const clearFieldError = (field: string) => {
        setFieldErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const validate = () => {
        const nextErrors: Record<string, string> = {};
        if (!email.trim()) {
            nextErrors.email = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            nextErrors.email = 'Please enter a valid email address.';
        }
        if (!password) {
            nextErrors.password = 'Password is required.';
        }
        return nextErrors;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const nextErrors = validate();
        setFieldErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setLoading(true);
        try {
            await login(email.trim(), password);
            setSucceeded(true);
            navigate('/dashboard');
        } catch (err: unknown) {
            const axiosLike = err as { response?: { data?: { message?: string } } };
            const message = !axiosLike?.response
                ? 'Unable to connect to the server. Please check your connection and try again.'
                : axiosLike.response.data?.message ||
                  'Incorrect email or password. Please try again.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = (token: string, googleUser: User) => {
        if (googleUser && googleUser._id) {
            establishSession(token, {
                ...googleUser,
                role: googleUser.role ?? 'user',
                createdAt: googleUser.createdAt ?? new Date().toISOString(),
                totalXP: googleUser.totalXP ?? 0,
                level: googleUser.level ?? 1,
                badges: googleUser.badges ?? [],
            });
        }
        setSucceeded(true);
        navigate('/dashboard');
    };

    const handleGoogleError = (message?: string) => {
        setError(message || 'Google sign-in failed. Please try again.');
    };

    return (
        <AuthLayout animationKey="login">
            <div className="hf-auth-card">
                <AuthCompanionPanel
                    kicker="HabitFlow Companion"
                    note="Every unbroken check-in strengthens your daily rhythm."
                    expression={expression}
                    caption={caption}
                />

                <div className="hf-auth-form-pane">
                    <div className="hf-auth-form-inner">
                        <div className="mb-5">
                            <h1 className="hf-auth-heading">
                                Welcome <em>back.</em>
                            </h1>
                            <p className="hf-auth-subcopy">Your progress is waiting.</p>
                        </div>

                        {error && (
                            <div className="hf-auth-global-err" role="alert">
                                <AlertCircle
                                    className="w-4 h-4 flex-shrink-0 mt-0.5"
                                    aria-hidden="true"
                                />
                                <span>{error}</span>
                            </div>
                        )}

                        <GoogleSignInButton
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                        />

                        <div className="hf-auth-divider" aria-hidden="true">
                            <span className="hf-auth-divider-line" />
                            <span className="hf-auth-divider-lbl">or with email</span>
                            <span className="hf-auth-divider-line" />
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                            <AuthFormInput
                                label="Email address"
                                icon={Mail}
                                id="login-email"
                                type="email"
                                value={email}
                                onFocus={() => handleFocusField('email')}
                                onBlur={() => handleBlurField('email')}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    clearFieldError('email');
                                    if (error) setError('');
                                    notifyTyping('email');
                                }}
                                placeholder="name@company.com"
                                autoComplete="email"
                                error={fieldErrors.email}
                                required
                            />

                            <div>
                                <AuthFormInput
                                    label="Password"
                                    icon={Lock}
                                    id="login-password"
                                    type="password"
                                    value={password}
                                    onFocus={() => handleFocusField('password')}
                                    onBlur={() => handleBlurField('password')}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        clearFieldError('password');
                                        if (error) setError('');
                                        notifyTyping('password');
                                    }}
                                    onPasswordVisibilityChange={(visible) =>
                                        setPasswordVisibility('password', visible)
                                    }
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    error={fieldErrors.password}
                                    required
                                />

                                <div className="flex justify-end mt-1">
                                    <button
                                        type="button"
                                        onClick={() => setShowResetInfo(true)}
                                        className="hf-auth-text-btn"
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                fullWidth
                                loading={loading}
                                aria-busy={loading}
                                iconRight={
                                    !loading ? (
                                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                    ) : undefined
                                }
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </Button>
                        </form>

                        <p className="hf-auth-footer">
                            Don&apos;t have an account?{' '}
                            <Link to="/signup" className="hf-auth-switch-link">
                                Create account
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <Modal
                open={showResetInfo}
                onClose={() => setShowResetInfo(false)}
                title="Password Assistance"
                subtitle="Account recovery guidance"
                size="sm"
                footer={
                    <Button variant="primary" onClick={() => setShowResetInfo(false)}>
                        Got it
                    </Button>
                }
            >
                <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--hf-text-secondary)' }}
                >
                    Self-service email password reset is not configured in this workspace yet. If your account is linked to Google, you can sign in using <strong>Continue with Google</strong>, or contact your workspace administrator for assistance.
                </p>
            </Modal>
        </AuthLayout>
    );
}
