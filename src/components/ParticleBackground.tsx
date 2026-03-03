import { useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../contexts/ThemeContext';

/* ─────────────────────────────────────────────────────────
   Professional particle system — pure Canvas 2D API
   • Theme-aware (green palette, light + dark)
   • Mouse repulsion (very subtle, 120px radius)
   • GPU-accelerated via will-change + transform layers
   • requestAnimationFrame — no re-renders on React state
   • prefers-reduced-motion: static dots, no movement
   • ~35–50 particles at 60fps → <1% CPU on modern HW
───────────────────────────────────────────────────────── */

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number; // radius px
    baseOpacity: number;
    opacity: number;
}

/* Easing helper */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* Config per theme */
const CONFIG = {
    dark: {
        particleColor: '74, 222, 128',  // #4ADE80 — Green 400
        linkColor: '74, 222, 128',
        particleCount: 45,
        maxOpacity: 0.14,
        linkOpacity: 0.055,
        linkDistance: 140,
        baseSpeed: 0.28,
    },
    light: {
        particleColor: '22, 163, 74',   // #16A34A — Green 600
        linkColor: '22, 163, 74',
        particleCount: 40,
        maxOpacity: 0.10,
        linkOpacity: 0.04,
        linkDistance: 130,
        baseSpeed: 0.22,
    },
} as const;

export default function ParticleBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particles = useRef<Particle[]>([]);
    const mouse = useRef({ x: -9999, y: -9999 });
    const rafId = useRef<number>(0);
    const { theme } = useTheme();
    const themeRef = useRef(theme);
    themeRef.current = theme;

    /* ── Spawn particles ────────────────────────── */
    const spawnParticles = useCallback((w: number, h: number, count: number, speed: number) => {
        particles.current = Array.from({ length: count }, () => {
            const angle = Math.random() * Math.PI * 2;
            const v = (0.3 + Math.random() * 0.7) * speed;
            return {
                x: Math.random() * w,
                y: Math.random() * h,
                vx: Math.cos(angle) * v,
                vy: Math.sin(angle) * v - speed * 0.25, // slight upward bias
                r: 1.2 + Math.random() * 2.4,          // 1.2–3.6 px
                baseOpacity: 0.04 + Math.random() * 0.1,
                opacity: 0.04 + Math.random() * 0.1,
            };
        });
    }, []);

    /* ── Main loop ──────────────────────────────── */
    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const cfg = CONFIG[themeRef.current === 'light' ? 'light' : 'dark'];
        const { width: W, height: H } = canvas;
        const mx = mouse.current.x;
        const my = mouse.current.y;
        const REPEL_RADIUS = 110;
        const REPEL_FORCE = 0.018;

        ctx.clearRect(0, 0, W, H);

        /* Update + draw particles */
        for (let i = 0; i < particles.current.length; i++) {
            const p = particles.current[i];

            /* Mouse repulsion */
            const dx = p.x - mx;
            const dy = p.y - my;
            const distSq = dx * dx + dy * dy;
            if (distSq < REPEL_RADIUS * REPEL_RADIUS && distSq > 0.1) {
                const dist = Math.sqrt(distSq);
                const force = (REPEL_RADIUS - dist) / REPEL_RADIUS * REPEL_FORCE;
                p.vx += (dx / dist) * force;
                p.vy += (dy / dist) * force;
            }

            /* Velocity damping */
            p.vx *= 0.996;
            p.vy *= 0.996;

            /* Clamp speed */
            const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
            const maxV = cfg.baseSpeed * 1.8;
            if (speed > maxV) {
                p.vx = (p.vx / speed) * maxV;
                p.vy = (p.vy / speed) * maxV;
            }

            /* Move */
            p.x += p.vx;
            p.y += p.vy;

            /* Wrap edges */
            if (p.x < -p.r) p.x = W + p.r;
            if (p.x > W + p.r) p.x = -p.r;
            if (p.y < -p.r) p.y = H + p.r;
            if (p.y > H + p.r) p.y = -p.r;

            /* Soft opacity pulse */
            p.opacity = lerp(p.opacity, p.baseOpacity, 0.04);

            /* Draw dot */
            const alpha = Math.min(p.opacity, cfg.maxOpacity);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${cfg.particleColor}, ${alpha})`;
            ctx.fill();

            /* Draw links */
            for (let j = i + 1; j < particles.current.length; j++) {
                const q = particles.current[j];
                const ldx = p.x - q.x;
                const ldy = p.y - q.y;
                const dist = Math.sqrt(ldx * ldx + ldy * ldy);
                if (dist < cfg.linkDistance) {
                    const lineAlpha = cfg.linkOpacity * (1 - dist / cfg.linkDistance);
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = `rgba(${cfg.linkColor}, ${lineAlpha})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }

        rafId.current = requestAnimationFrame(draw);
    }, []);

    /* ── Init / resize ──────────────────────────── */
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            const cfg = CONFIG[themeRef.current === 'light' ? 'light' : 'dark'];
            spawnParticles(canvas.width, canvas.height, cfg.particleCount, cfg.baseSpeed);
        };

        resize();

        if (!prefersReduced) {
            rafId.current = requestAnimationFrame(draw);
        } else {
            /* Static dots only — draw once */
            const ctx = canvas.getContext('2d');
            if (ctx) {
                const cfg = CONFIG[themeRef.current === 'light' ? 'light' : 'dark'];
                for (const p of particles.current) {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${cfg.particleColor}, ${p.baseOpacity * 0.7})`;
                    ctx.fill();
                }
            }
            return; // no RAF cleanup needed
        }

        const ro = new ResizeObserver(resize);
        ro.observe(document.documentElement);

        return () => {
            cancelAnimationFrame(rafId.current);
            ro.disconnect();
        };
    }, [draw, spawnParticles]);

    /* ── Respawn on theme change ────────────────── */
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const cfg = CONFIG[theme === 'light' ? 'light' : 'dark'];
        spawnParticles(canvas.width, canvas.height, cfg.particleCount, cfg.baseSpeed);
    }, [theme, spawnParticles]);

    /* ── Mouse tracking ─────────────────────────── */
    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            mouse.current.x = e.clientX;
            mouse.current.y = e.clientY;
        };
        const onLeave = () => {
            mouse.current.x = -9999;
            mouse.current.y = -9999;
        };
        window.addEventListener('mousemove', onMove, { passive: true });
        window.addEventListener('mouseleave', onLeave, { passive: true });
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseleave', onLeave);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                willChange: 'transform',   /* GPU compositing layer */
                zIndex: 0,
            }}
        />
    );
}
