import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import googleAuthRoutes from './routes/googleAuth.js';
import habitRoutes from './routes/habits.js';
import adminRoutes from './routes/admin.js';

const DEFAULT_PRODUCTION_ORIGINS = [
    'https://task-manager-kappa-coral.vercel.app',
];

const DEV_LOCAL_ORIGINS = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:4173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:4173',
];

/**
 * Resolves explicit CORS origin allowlist from environment configuration.
 */
export function buildAllowedOrigins() {
    const origins = new Set(DEFAULT_PRODUCTION_ORIGINS);

    if (process.env.FRONTEND_URL) {
        origins.add(process.env.FRONTEND_URL.trim().replace(/\/+$/, ''));
    }

    if (process.env.ALLOWED_ORIGINS) {
        for (const raw of process.env.ALLOWED_ORIGINS.split(',')) {
            const trimmed = raw.trim().replace(/\/+$/, '');
            if (trimmed) origins.add(trimmed);
        }
    }

    if (process.env.NODE_ENV !== 'production') {
        for (const localOrigin of DEV_LOCAL_ORIGINS) {
            origins.add(localOrigin);
        }
    }

    return origins;
}

/**
 * Builds the Express application cleanly for both server boot and integration tests.
 */
export function createApp({
    authRouter = authRoutes,
    googleAuthRouter = googleAuthRoutes,
    habitsRouter = habitRoutes,
    adminRouter = adminRoutes,
} = {}) {
    const app = express();
    const allowedOrigins = buildAllowedOrigins();

    app.use(
        cors({
            origin(origin, callback) {
                // Allow requests with no Origin header (health checks, server-to-server, curl)
                if (!origin) {
                    return callback(null, true);
                }
                const normalized = origin.trim().replace(/\/+$/, '');
                if (allowedOrigins.has(normalized)) {
                    return callback(null, true);
                }
                return callback(null, false);
            },
        })
    );

    app.use(express.json());

    // Routes
    app.use('/api/auth', authRouter);
    app.use('/api/auth', googleAuthRouter);
    app.use('/api/habits', habitsRouter);
    app.use('/api/admin', adminRouter);

    // Health check
    app.get('/api/health', (req, res) => {
        res.json({ status: 'ok', message: 'Server is running' });
    });

    // Unknown API route fallback
    app.use('/api', (req, res) => {
        res.status(404).json({ message: 'API endpoint not found' });
    });

    // Global JSON / Express error boundary without leaking internal stack traces
    app.use((err, req, res, next) => {
        if (err?.type === 'entity.parse.failed') {
            return res.status(400).json({ message: 'Invalid JSON request payload' });
        }
        console.error('Unhandled API Error:', err?.message || err);
        if (res.headersSent) {
            return next(err);
        }
        return res.status(err?.status || 500).json({ message: 'Internal server error' });
    });

    return app;
}

