import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MascotExpression } from './HabitFlowMascot';

export type AuthFieldName = 'username' | 'email' | 'password' | 'confirmPassword';

interface UseAuthMascotOptions {
    mode: 'login' | 'signup';
    loading: boolean;
    succeeded: boolean;
    hasError: boolean;
}

/**
 * Predictable state hook binding real authentication form interactions
 * (focus, typing, password privacy toggle, validation/API errors, loading, success)
 * directly to The HabitFlow Companion's expression and contextual whisper caption.
 */
export function useAuthMascotState({
    mode,
    loading,
    succeeded,
    hasError,
}: UseAuthMascotOptions) {
    const [focusedField, setFocusedField] = useState<AuthFieldName | null>(null);
    const [hasInteracted, setHasInteracted] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [revealedFields, setRevealedFields] = useState<{
        password: boolean;
        confirmPassword: boolean;
    }>({
        password: false,
        confirmPassword: false,
    });

    const typingTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (typingTimerRef.current !== null) {
                window.clearTimeout(typingTimerRef.current);
            }
        };
    }, []);

    const handleFocusField = useCallback((field: AuthFieldName) => {
        setHasInteracted(true);
        setFocusedField(field);
    }, []);

    const handleBlurField = useCallback((field: AuthFieldName) => {
        setFocusedField((prev) => (prev === field ? null : prev));
    }, []);

    const notifyTyping = useCallback((field: AuthFieldName) => {
        setHasInteracted(true);
        setFocusedField(field);
        setIsTyping(true);
        if (typingTimerRef.current !== null) {
            window.clearTimeout(typingTimerRef.current);
        }
        typingTimerRef.current = window.setTimeout(() => {
            setIsTyping(false);
        }, 850);
    }, []);

    const setPasswordVisibility = useCallback(
        (field: 'password' | 'confirmPassword', visible: boolean) => {
            setHasInteracted(true);
            setRevealedFields((prev) => ({ ...prev, [field]: visible }));
        },
        []
    );

    const anyPasswordRevealed = revealedFields.password || revealedFields.confirmPassword;
    const isOnPasswordField =
        focusedField === 'password' || focusedField === 'confirmPassword';

    const expression: MascotExpression = useMemo(() => {
        if (succeeded) {
            return mode === 'signup' ? 'celebrating' : 'success';
        }
        if (loading) {
            return 'loading';
        }
        if (hasError) {
            return 'error';
        }
        if (isOnPasswordField) {
            const fieldKey = focusedField as 'password' | 'confirmPassword';
            return revealedFields[fieldKey] ? 'passwordVisible' : 'password';
        }
        if (anyPasswordRevealed) {
            return 'passwordVisible';
        }
        if (isTyping) {
            return 'typing';
        }
        if (focusedField === 'username' || focusedField === 'email') {
            return 'looking';
        }
        return hasInteracted ? 'idle' : 'welcome';
    }, [
        succeeded,
        mode,
        loading,
        hasError,
        isOnPasswordField,
        focusedField,
        revealedFields,
        anyPasswordRevealed,
        isTyping,
        hasInteracted,
    ]);

    const caption = useMemo(() => {
        if (succeeded) {
            return mode === 'signup'
                ? "You're in! Let's start growing."
                : "You're in! Taking you inside.";
        }
        if (loading) {
            return 'Getting your workspace ready...';
        }
        if (hasError) {
            return "Something didn't match — let's check.";
        }
        if (expression === 'passwordVisible') {
            return 'Quick peek — password visible.';
        }
        if (expression === 'password') {
            return 'Your secret stays safe with me.';
        }
        if (focusedField === 'email') {
            return 'Where can we reach you?';
        }
        if (focusedField === 'username') {
            return "Let's start with your name.";
        }
        if (expression === 'typing') {
            return 'Looking good — keep going.';
        }
        return mode === 'login'
            ? 'Welcome back! Missed your progress?'
            : 'Hey! Ready to grow something?';
    }, [succeeded, loading, hasError, expression, focusedField, mode]);

    return {
        expression,
        caption,
        handleFocusField,
        handleBlurField,
        notifyTyping,
        setPasswordVisibility,
    };
}

