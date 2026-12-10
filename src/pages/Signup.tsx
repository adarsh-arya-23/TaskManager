import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    AlertCircle,
    ArrowRight,
    Lock,
    Mail,
    User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthFormInput from '../components/AuthFormInput';
import AuthLayout from '../components/AuthLayout';
import { AuthCompanionPanel } from '../components/mascot/AuthCompanionPanel';
import { useAuthMascotState } from '../components/mascot/useAuthMascotState';
import { Button } from '../components/ui';

export default function Signup() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [globalError, setGlobalError] = useState('');
    const [loading, setLoading] = useState(false);
    const [succeeded, setSucceeded] = useState(false);

    const { signup } = useAuth();
    const navigate = useNavigate();

    const {
        expression,
        caption,
        handleFocusField,
        handleBlurField,
        notifyTyping,
        setPasswordVisibility,
    } = useAuthMascotState({
        mode: 'signup',
        loading,
        succeeded,
        hasError: Boolean(globalError) || Object.keys(fieldErrors).length > 0,
    });

    const validate = () => {
        const errors: Record<string, string> = {};
        if (!username.trim()) {
            errors.username = 'Full name is required.';
        } else if (username.trim().length < 3) {
            errors.username = 'Name must be at least 3 characters.';
        }
        if (!email.trim()) {
            errors.email = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.email = 'Please enter a valid email address.';
        }
        if (!password) {
            errors.password = 'Password is required.';
        } else if (password.length < 6) {
            errors.password = 'Must be at least 6 characters.';
        }
        if (!confirmPassword) {
            errors.confirmPassword = 'Please confirm your password.';
        } else if (password !== confirmPassword) {
            errors.confirmPassword = 'Passwords do not match.';
        }
        return errors;
    };

    const clearField = (field: string) => {
        setFieldErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
        if (globalError) setGlobalError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setGlobalError('');

        const errors = validate();
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setLoading(true);
        try {
            await signup(username.trim(), email.trim(), password);
            setSucceeded(true);
            navigate('/dashboard');
        } catch (err: unknown) {
            const axiosLike = err as { response?: { data?: { message?: string } } };
            const message = !axiosLike?.response
                ? 'Unable to connect to the server. Please check your connection and try again.'
                : axiosLike.response.data?.message ||
                  'Failed to create account. Please try again.';
            setGlobalError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout animationKey="signup">
            <div className="hf-auth-card">
                <AuthCompanionPanel
                    kicker="HabitFlow Companion"
                    note="Small repeatable anchors compound into steady, lasting growth."
                    expression={expression}
                    caption={caption}
                />

                <div className="hf-auth-form-pane">
                    <div className="hf-auth-form-inner">
                        <div className="mb-5">
                            <h1 className="hf-auth-heading">
                                Create <em>account.</em>
                            </h1>
                            <p className="hf-auth-subcopy">
                                Every great habit starts somewhere. Let&apos;s grow something consistent.
                            </p>
                        </div>

                        {globalError && (
                            <div className="hf-auth-global-err" role="alert">
                                <AlertCircle
                                    className="w-4 h-4 flex-shrink-0 mt-0.5"
                                    aria-hidden="true"
                                />
                                <span>{globalError}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
                            <AuthFormInput
                                label="Full name"
                                icon={UserIcon}
                                id="signup-name"
                                type="text"
                                value={username}
                                onFocus={() => handleFocusField('username')}
                                onBlur={() => handleBlurField('username')}
                                onChange={(e) => {
                                    setUsername(e.target.value);
                                    clearField('username');
                                    notifyTyping('username');
                                }}
                                placeholder="Alex Morgan"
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
                                onFocus={() => handleFocusField('email')}
                                onBlur={() => handleBlurField('email')}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    clearField('email');
                                    notifyTyping('email');
                                }}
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
                                onFocus={() => handleFocusField('password')}
                                onBlur={() => handleBlurField('password')}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    clearField('password');
                                    notifyTyping('password');
                                }}
                                onPasswordVisibilityChange={(visible) =>
                                    setPasswordVisibility('password', visible)
                                }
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
                                onFocus={() => handleFocusField('confirmPassword')}
                                onBlur={() => handleBlurField('confirmPassword')}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    clearField('confirmPassword');
                                    notifyTyping('confirmPassword');
                                }}
                                onPasswordVisibilityChange={(visible) =>
                                    setPasswordVisibility('confirmPassword', visible)
                                }
                                placeholder="••••••••"
                                autoComplete="new-password"
                                error={fieldErrors.confirmPassword}
                                required
                            />

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                fullWidth
                                loading={loading}
                                aria-busy={loading}
                                className="mt-1"
                                iconRight={
                                    !loading ? (
                                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                    ) : undefined
                                }
                            >
                                {loading ? 'Creating account...' : 'Create Account'}
                            </Button>
                        </form>

                        <p className="hf-auth-footer">
                            Already have an account?{' '}
                            <Link to="/login" className="hf-auth-switch-link">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </AuthLayout>
    );
}
