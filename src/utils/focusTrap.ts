const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Keeps Tab and Shift+Tab keyboard focus circulating within a modal or drawer container.
 */
export function trapTabFocus(container: HTMLElement | null, event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !container) return;

    const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.hasAttribute('hidden') && el.getAttribute('aria-hidden') !== 'true'
    );

    if (focusables.length === 0) {
        event.preventDefault();
        return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
        if (!active || !container.contains(active) || active === first) {
            event.preventDefault();
            last.focus();
        }
    } else if (!active || !container.contains(active) || active === last) {
        event.preventDefault();
        first.focus();
    }
}

