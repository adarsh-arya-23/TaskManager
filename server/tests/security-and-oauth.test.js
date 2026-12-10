import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { createAdminRouter } from '../routes/admin.js';
import { createAuthRouter } from '../routes/auth.js';
import { createGoogleAuthRouter } from '../routes/googleAuth.js';

const TEST_JWT_SECRET = 'habitflow-test-jwt-secret-key-at-least-32-chars';
const TEST_GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';

const ADMIN_ID = '65a111111111111111111111';
const USER_ID = '65a222222222222222222222';
const OTHER_USER_ID = '65a333333333333333333333';
const NONEXISTENT_ID = '65a999999999999999999999';

function createQueryResult(value) {
    const promise = Promise.resolve(value);
    return {
        select() {
            return createQueryResult(value ? stripExcluded(value, arguments[0]) : null);
        },
        sort() {
            return createQueryResult(value);
        },
        limit() {
            return createQueryResult(value);
        },
        populate() {
            return createQueryResult(value);
        },
        then(onFulfilled, onRejected) {
            return promise.then(onFulfilled, onRejected);
        },
        catch(onRejected) {
            return promise.catch(onRejected);
        },
    };
}

function stripExcluded(item, fields = '') {
    const excludePassword = typeof fields === 'string' && fields.includes('-password');
    const cleanOne = (doc) => {
        if (!doc) return null;
        const copy = { ...doc };
        if (excludePassword) {
            delete copy.password;
        }
        return copy;
    };
    return Array.isArray(item) ? item.map(cleanOne) : cleanOne(item);
}

function createInMemoryStores() {
    let seq = 100;
    const users = new Map();
    const habitsDeletedFor = [];
    const logsDeletedFor = [];

    class MockUser {
        constructor(data) {
            seq += 1;
            this._id = data._id || `65b000000000000000000${String(seq).padStart(3, '0')}`;
            this.username = data.username;
            this.email = data.email?.toLowerCase();
            this.password = data.password;
            this.role = data.role || 'user';
            this.totalXP = data.totalXP ?? 0;
            this.level = data.level ?? 1;
            this.badges = data.badges ?? [];
            this.googleId = data.googleId;
            this.profilePicture = data.profilePicture;
            this.createdAt = data.createdAt || new Date().toISOString();
        }

        async save() {
            users.set(this._id.toString(), this);
            return this;
        }
    }

    MockUser.seed = (userData) => {
        const instance = new MockUser(userData);
        users.set(instance._id.toString(), instance);
        return instance;
    };

    MockUser.findById = (id) => {
        const found = users.get(String(id)) || null;
        return createQueryResult(found);
    };

    MockUser.find = () => createQueryResult(Array.from(users.values()));

    MockUser.findOne = (query) => {
        const all = Array.from(users.values());
        let match = null;
        if (query?.$or) {
            match =
                all.find((u) =>
                    query.$or.some((cond) =>
                        Object.entries(cond).every(([k, v]) => v !== undefined && u[k] === v)
                    )
                ) || null;
        } else {
            match =
                all.find((u) => Object.entries(query || {}).every(([k, v]) => u[k] === v)) || null;
        }
        return createQueryResult(match);
    };

    MockUser.findByIdAndUpdate = (id, update) => {
        const existing = users.get(String(id));
        if (!existing) return createQueryResult(null);
        Object.assign(existing, update);
        users.set(String(id), existing);
        return createQueryResult(existing);
    };

    MockUser.findByIdAndDelete = async (id) => {
        const existing = users.get(String(id)) || null;
        if (existing) users.delete(String(id));
        return existing;
    };

    MockUser.countDocuments = async () => users.size;

    const MockHabit = {
        async countDocuments() {
            return 0;
        },
        find() {
            return createQueryResult([]);
        },
        async aggregate() {
            return [];
        },
        async deleteMany({ userId }) {
            habitsDeletedFor.push(String(userId));
        },
    };

    const MockDailyLog = {
        async countDocuments() {
            return 0;
        },
        async distinct() {
            return [];
        },
        find() {
            return createQueryResult([]);
        },
        async deleteMany({ userId }) {
            logsDeletedFor.push(String(userId));
        },
    };

    return {
        users,
        habitsDeletedFor,
        logsDeletedFor,
        MockUser,
        MockHabit,
        MockDailyLog,
    };
}

describe('HabitFlow Backend Security & Google OAuth Hardening', () => {
    let server;
    let baseUrl;
    let stores;
    let googleTokenRegistry;

    before(async () => {
        process.env.JWT_SECRET = TEST_JWT_SECRET;
        process.env.GOOGLE_CLIENT_ID = TEST_GOOGLE_CLIENT_ID;
        process.env.NODE_ENV = 'test';

        stores = createInMemoryStores();
        googleTokenRegistry = new Map();

        class MockOAuth2Client {
            async getTokenInfo(accessToken) {
                const entry = googleTokenRegistry.get(accessToken);
                if (!entry) throw new Error('Invalid access token');
                return {
                    aud: entry.aud,
                    sub: entry.sub,
                    email: entry.email,
                    email_verified: entry.email_verified,
                };
            }

            async verifyIdToken({ idToken }) {
                const entry = googleTokenRegistry.get(idToken);
                if (!entry || entry.aud !== TEST_GOOGLE_CLIENT_ID) {
                    throw new Error('Invalid ID token');
                }
                return { getPayload: () => entry };
            }
        }

        const mockFetch = async (_url, options) => {
            const authHeader = options?.headers?.Authorization || '';
            const token = authHeader.replace(/^Bearer\s+/i, '');
            const entry = googleTokenRegistry.get(token);
            if (!entry) {
                return { ok: false, status: 401, async json() { return {}; } };
            }
            return {
                ok: true,
                status: 200,
                async json() {
                    return {
                        sub: entry.sub,
                        email: entry.email,
                        email_verified: entry.email_verified,
                        name: entry.name,
                        picture: entry.picture,
                    };
                },
            };
        };

        const authMw = createAuthMiddleware({ UserModel: stores.MockUser });
        const adminRouter = createAdminRouter({
            UserModel: stores.MockUser,
            HabitModel: stores.MockHabit,
            DailyLogModel: stores.MockDailyLog,
            authMiddleware: authMw,
        });
        const authRouter = createAuthRouter({
            UserModel: stores.MockUser,
            authMiddleware: authMw,
        });
        const googleAuthRouter = createGoogleAuthRouter({
            UserModel: stores.MockUser,
            OAuthClientClass: MockOAuth2Client,
            fetchImpl: mockFetch,
        });

        const app = createApp({
            authRouter,
            googleAuthRouter,
            adminRouter,
        });

        await new Promise((resolve) => {
            server = http.createServer(app);
            server.listen(0, '127.0.0.1', () => {
                const addr = server.address();
                baseUrl = `http://127.0.0.1:${addr.port}`;
                resolve();
            });
        });
    });

    after(async () => {
        await new Promise((resolve) => server.close(resolve));
    });

    beforeEach(() => {
        stores.users.clear();
        stores.habitsDeletedFor.length = 0;
        stores.logsDeletedFor.length = 0;
        googleTokenRegistry.clear();

        stores.MockUser.seed({
            _id: ADMIN_ID,
            username: 'PlatformAdmin',
            email: 'admin@habitflow.test',
            password: 'hashed-password',
            role: 'admin',
            googleId: 'google-sub-admin-1',
        });

        stores.MockUser.seed({
            _id: USER_ID,
            username: 'RegularUser',
            email: 'user@habitflow.test',
            password: 'hashed-password',
            role: 'user',
        });

        stores.MockUser.seed({
            _id: OTHER_USER_ID,
            username: 'SecondUser',
            email: 'second@habitflow.test',
            password: 'hashed-password',
            role: 'user',
        });
    });

    const signFor = (userId) => jwt.sign({ userId }, TEST_JWT_SECRET, { expiresIn: '1h' });

    async function request(method, path, { token, body, headers = {} } = {}) {
        const res = await fetch(`${baseUrl}${path}`, {
            method,
            headers: {
                ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...headers,
            },
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        const data = await res.json().catch(() => null);
        return { status: res.status, data, headers: res.headers };
    }

    it('blocks admin self-demotion on PUT /api/admin/users/:userId/role with HTTP 403', async () => {
        const adminToken = signFor(ADMIN_ID);
        const res = await request('PUT', `/api/admin/users/${ADMIN_ID}/role`, {
            token: adminToken,
            body: { role: 'user' },
        });
        assert.equal(res.status, 403);
        assert.match(res.data.message, /cannot demote/i);
        assert.equal(stores.users.get(ADMIN_ID).role, 'admin');
    });

    it('blocks admin self-demotion on PUT /api/admin/users/:userId even if request body omits or spoofs requester', async () => {
        const adminToken = signFor(ADMIN_ID);
        const res = await request('PUT', `/api/admin/users/${ADMIN_ID}`, {
            token: adminToken,
            body: { role: 'user', actingUserId: OTHER_USER_ID, username: 'RenamedAdmin' },
        });
        assert.equal(res.status, 403);
        assert.equal(stores.users.get(ADMIN_ID).role, 'admin');
        assert.equal(stores.users.get(ADMIN_ID).username, 'PlatformAdmin');
    });

    it('blocks admin self-deletion on DELETE /api/admin/users/:userId with HTTP 403', async () => {
        const adminToken = signFor(ADMIN_ID);
        const res = await request('DELETE', `/api/admin/users/${ADMIN_ID}`, {
            token: adminToken,
        });
        assert.equal(res.status, 403);
        assert.match(res.data.message, /cannot delete/i);
        assert.ok(stores.users.has(ADMIN_ID));
    });

    it('allows admin to update own non-demoted profile fields while preserving admin role', async () => {
        const adminToken = signFor(ADMIN_ID);
        const res = await request('PUT', `/api/admin/users/${ADMIN_ID}`, {
            token: adminToken,
            body: { username: 'ChiefAdmin', role: 'admin' },
        });
        assert.equal(res.status, 200);
        assert.equal(res.data.username, 'ChiefAdmin');
        assert.equal(res.data.role, 'admin');
        assert.equal(res.data.password, undefined);
    });

    it('allows admin to promote and demote another user via API', async () => {
        const adminToken = signFor(ADMIN_ID);
        const promote = await request('PUT', `/api/admin/users/${USER_ID}/role`, {
            token: adminToken,
            body: { role: 'admin' },
        });
        assert.equal(promote.status, 200);
        assert.equal(promote.data.role, 'admin');

        const demote = await request('PUT', `/api/admin/users/${USER_ID}/role`, {
            token: adminToken,
            body: { role: 'user' },
        });
        assert.equal(demote.status, 200);
        assert.equal(demote.data.role, 'user');
    });

    it('allows admin to delete another user and returns 404 when deleting nonexistent ID', async () => {
        const adminToken = signFor(ADMIN_ID);
        const delRes = await request('DELETE', `/api/admin/users/${USER_ID}`, {
            token: adminToken,
        });
        assert.equal(delRes.status, 200);
        assert.equal(stores.users.has(USER_ID), false);
        assert.ok(stores.habitsDeletedFor.includes(USER_ID));
        assert.ok(stores.logsDeletedFor.includes(USER_ID));

        const missingRes = await request('DELETE', `/api/admin/users/${NONEXISTENT_ID}`, {
            token: adminToken,
        });
        assert.equal(missingRes.status, 404);
    });

    it('rejects non-admin user attempts across admin endpoints with HTTP 403', async () => {
        const userToken = signFor(USER_ID);
        const checks = await Promise.all([
            request('GET', '/api/admin/users', { token: userToken }),
            request('GET', '/api/admin/stats', { token: userToken }),
            request('PUT', `/api/admin/users/${OTHER_USER_ID}/role`, {
                token: userToken,
                body: { role: 'admin' },
            }),
            request('DELETE', `/api/admin/users/${OTHER_USER_ID}`, { token: userToken }),
        ]);
        for (const r of checks) {
            assert.equal(r.status, 403);
        }
    });

    it('rejects unauthenticated or deleted-user tokens with HTTP 401', async () => {
        const deletedToken = signFor(NONEXISTENT_ID);
        const checks = await Promise.all([
            request('GET', '/api/admin/users'),
            request('PUT', `/api/admin/users/${USER_ID}/role`, {
                token: 'invalid.jwt.token',
                body: { role: 'admin' },
            }),
            request('DELETE', `/api/admin/users/${USER_ID}`, { token: deletedToken }),
        ]);
        for (const r of checks) {
            assert.equal(r.status, 401);
        }
    });

    it('returns HTTP 400 for malformed user ObjectId params instead of 500 CastError', async () => {
        const adminToken = signFor(ADMIN_ID);
        const res = await request('PUT', '/api/admin/users/not-a-valid-id/role', {
            token: adminToken,
            body: { role: 'admin' },
        });
        assert.equal(res.status, 400);
    });

    it('returns DB role immediately when an existing Google admin signs in and matches /auth/me', async () => {
        googleTokenRegistry.set('valid-admin-access-token', {
            aud: TEST_GOOGLE_CLIENT_ID,
            sub: 'google-sub-admin-1',
            email: 'admin@habitflow.test',
            email_verified: true,
            name: 'PlatformAdmin',
            picture: 'https://example.test/admin.png',
        });

        const oauthRes = await request('POST', '/api/auth/google', {
            body: { accessToken: 'valid-admin-access-token' },
        });
        assert.equal(oauthRes.status, 200);
        assert.ok(oauthRes.data.token);
        assert.equal(oauthRes.data.user._id, ADMIN_ID);
        assert.equal(oauthRes.data.user.role, 'admin');
        assert.equal(oauthRes.data.user.password, undefined);

        const meRes = await request('GET', '/api/auth/me', { token: oauthRes.data.token });
        assert.equal(meRes.status, 200);
        assert.equal(meRes.data._id, oauthRes.data.user._id);
        assert.equal(meRes.data.role, 'admin');
    });

    it('creates a new Google user with server-enforced default user role and ignores client role spoofing', async () => {
        googleTokenRegistry.set('new-google-access-token', {
            aud: TEST_GOOGLE_CLIENT_ID,
            sub: 'google-sub-brand-new',
            email: 'newcomer@habitflow.test',
            email_verified: true,
            name: 'RegularUser', // Collides intentionally with existing username
            picture: 'https://example.test/new.png',
        });

        const res = await request('POST', '/api/auth/google', {
            body: {
                accessToken: 'new-google-access-token',
                role: 'admin',
                email: 'admin@habitflow.test',
            },
        });

        assert.equal(res.status, 200);
        assert.equal(res.data.user.email, 'newcomer@habitflow.test');
        assert.equal(res.data.user.role, 'user');
        assert.notEqual(res.data.user.username, 'RegularUser');
        assert.equal(res.data.user.password, undefined);
    });

    it('rejects unverified payloads, missing tokens, and wrong-audience Google tokens', async () => {
        googleTokenRegistry.set('wrong-aud-token', {
            aud: 'other-app-client-id.apps.googleusercontent.com',
            sub: 'sub-999',
            email: 'admin@habitflow.test',
            email_verified: true,
            name: 'Attacker',
        });

        const forgedBodyOnly = await request('POST', '/api/auth/google', {
            body: { email: 'admin@habitflow.test', googleId: 'fake-id' },
        });
        assert.equal(forgedBodyOnly.status, 400);

        const wrongAud = await request('POST', '/api/auth/google', {
            body: { accessToken: 'wrong-aud-token' },
        });
        assert.equal(wrongAud.status, 401);
    });

    it('verifies Google ID tokens via verifyIdToken and preserves DB role', async () => {
        googleTokenRegistry.set('valid-google-id-token', {
            aud: TEST_GOOGLE_CLIENT_ID,
            sub: 'google-sub-admin-1',
            email: 'admin@habitflow.test',
            email_verified: true,
            name: 'PlatformAdmin',
            picture: 'https://example.test/idtoken-admin.png',
        });

        const res = await request('POST', '/api/auth/google', {
            body: { token: 'valid-google-id-token' },
        });
        assert.equal(res.status, 200);
        assert.equal(res.data.user.role, 'admin');
        assert.ok(res.data.token);
    });

    it('enforces explicit CORS origin allowlist for allowed vs disallowed origins', async () => {
        const allowed = await request('GET', '/api/health', {
            headers: { Origin: 'https://task-manager-kappa-coral.vercel.app' },
        });
        assert.equal(allowed.status, 200);
        assert.equal(
            allowed.headers.get('access-control-allow-origin'),
            'https://task-manager-kappa-coral.vercel.app'
        );

        const blocked = await request('GET', '/api/health', {
            headers: { Origin: 'https://untrusted-origin.example.com' },
        });
        assert.equal(blocked.headers.get('access-control-allow-origin'), null);
    });
});

