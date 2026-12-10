import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import express from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function sanitizeBaseUsername(name, email) {
    const raw = (name || email.split('@')[0] || 'habitbuilder').trim();
    const cleaned = raw.replace(/\s+/g, ' ').slice(0, 32);
    if (cleaned.length >= 3) {
        return cleaned;
    }
    const emailLocal = email.split('@')[0].trim();
    if (emailLocal.length >= 3) {
        return emailLocal.slice(0, 32);
    }
    return `user_${emailLocal || 'hf'}`;
}

async function resolveUniqueUsername(UserModel, name, email) {
    const base = sanitizeBaseUsername(name, email);
    const existing = await UserModel.findOne({ username: base }).select('_id');
    if (!existing) {
        return base;
    }

    for (let i = 0; i < 6; i++) {
        const suffix = crypto.randomBytes(2).toString('hex');
        const candidate = `${base.slice(0, 26)}_${suffix}`;
        const conflict = await UserModel.findOne({ username: candidate }).select('_id');
        if (!conflict) {
            return candidate;
        }
    }

    return `${base.slice(0, 20)}_${Date.now().toString(36)}`;
}

async function verifyGoogleCredentials({
    accessToken,
    idToken,
    oauthClient,
    googleClientId,
    fetchImpl,
}) {
    if (idToken) {
        const ticket = await oauthClient.verifyIdToken({
            idToken,
            audience: googleClientId,
        });
        const payload = ticket.getPayload();
        if (!payload?.email || !payload?.sub || payload.email_verified === false) {
            throw new Error('Google ID token did not provide a verified account');
        }
        return {
            email: payload.email.trim().toLowerCase(),
            googleId: payload.sub,
            name: payload.name || '',
            picture: payload.picture || undefined,
        };
    }

    const tokenInfo = await oauthClient.getTokenInfo(accessToken);
    const tokenAudience = tokenInfo?.aud || tokenInfo?.azp;
    if (!tokenAudience || tokenAudience !== googleClientId) {
        throw new Error('Google access token audience mismatch');
    }
    if (tokenInfo.email_verified === false) {
        throw new Error('Google account email is not verified');
    }

    const userInfoRes = await fetchImpl('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userInfoRes.ok) {
        throw new Error('Unable to verify Google user profile');
    }

    const profile = await userInfoRes.json();
    if (!profile?.email || !profile?.sub || profile.email_verified === false) {
        throw new Error('Google profile did not provide a verified email');
    }

    if (tokenInfo.sub && profile.sub !== tokenInfo.sub) {
        throw new Error('Google token subject mismatch');
    }
    if (
        tokenInfo.email &&
        profile.email.trim().toLowerCase() !== tokenInfo.email.trim().toLowerCase()
    ) {
        throw new Error('Google token email mismatch');
    }

    return {
        email: profile.email.trim().toLowerCase(),
        googleId: profile.sub,
        name: profile.name || '',
        picture: profile.picture || undefined,
    };
}

/**
 * Builds the Google OAuth router with verifiable token checks and consistent DB role responses.
 */
export function createGoogleAuthRouter({
    UserModel = User,
    OAuthClientClass = OAuth2Client,
    fetchImpl = fetch,
} = {}) {
    const router = express.Router();

    router.post('/google', async (req, res) => {
        try {
            const googleClientId = process.env.GOOGLE_CLIENT_ID;
            if (!googleClientId || !process.env.JWT_SECRET) {
                console.error('Missing GOOGLE_CLIENT_ID or JWT_SECRET configuration');
                return res.status(500).json({
                    message: 'Google authentication is not configured on the server',
                });
            }

            const rawAccessToken =
                typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';
            const rawIdToken =
                typeof req.body?.idToken === 'string'
                    ? req.body.idToken.trim()
                    : typeof req.body?.token === 'string'
                    ? req.body.token.trim()
                    : '';

            if (!rawAccessToken && !rawIdToken) {
                return res.status(400).json({
                    message: 'Google authentication token is required',
                });
            }

            const oauthClient = new OAuthClientClass(googleClientId);
            let verified;
            try {
                verified = await verifyGoogleCredentials({
                    accessToken: rawAccessToken,
                    idToken: rawIdToken,
                    oauthClient,
                    googleClientId,
                    fetchImpl,
                });
            } catch (verifyErr) {
                console.error('Google token verification failed:', verifyErr.message);
                return res.status(401).json({
                    message: 'Invalid or unverified Google credentials',
                });
            }

            let user = await UserModel.findOne({
                $or: [{ googleId: verified.googleId }, { email: verified.email }],
            });

            if (user) {
                if (user.googleId && user.googleId !== verified.googleId) {
                    return res.status(403).json({
                        message: 'This email is already linked to a different Google account.',
                    });
                }

                let modified = false;
                if (!user.googleId) {
                    user.googleId = verified.googleId;
                    modified = true;
                }
                if (verified.picture && !user.profilePicture) {
                    user.profilePicture = verified.picture;
                    modified = true;
                }
                if (modified) {
                    await user.save();
                }
            } else {
                const username = await resolveUniqueUsername(
                    UserModel,
                    verified.name,
                    verified.email
                );
                const randomSecret = crypto.randomBytes(32).toString('hex');
                const hashedPassword = await bcrypt.hash(randomSecret, 12);

                user = new UserModel({
                    username,
                    email: verified.email,
                    googleId: verified.googleId,
                    profilePicture: verified.picture,
                    password: hashedPassword,
                });
                await user.save();
            }

            const sessionToken = jwt.sign(
                { userId: user._id },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );

            res.json({
                token: sessionToken,
                user: {
                    _id: user._id,
                    username: user.username,
                    email: user.email,
                    totalXP: user.totalXP,
                    level: user.level,
                    role: user.role,
                    badges: user.badges,
                    profilePicture: user.profilePicture,
                    createdAt: user.createdAt,
                },
            });
        } catch (error) {
            console.error('Google OAuth error:', error);
            res.status(500).json({ message: 'Server error during Google authentication' });
        }
    });

    return router;
}

export default createGoogleAuthRouter();
