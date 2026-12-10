import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';

function extractBearerToken(req) {
    const rawHeader = req.header('Authorization');
    if (!rawHeader || typeof rawHeader !== 'string') {
        return null;
    }
    const match = rawHeader.match(/^Bearer\s+(.+)$/i);
    return match ? match[1].trim() : null;
}

/**
 * Factory for authentication middleware that validates JWT signatures,
 * checks account existence in MongoDB, and loads fresh user role metadata.
 */
export function createAuthMiddleware({ UserModel = User } = {}) {
    return async (req, res, next) => {
        try {
            if (!process.env.JWT_SECRET) {
                console.error('JWT_SECRET is not configured');
                return res.status(500).json({ message: 'Authentication service is misconfigured' });
            }

            const token = extractBearerToken(req);
            if (!token) {
                return res.status(401).json({ message: 'No authentication token, access denied' });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            if (!decoded?.userId || !mongoose.Types.ObjectId.isValid(decoded.userId)) {
                return res.status(401).json({ message: 'Token is not valid' });
            }

            const user = await UserModel.findById(decoded.userId).select('role username email');
            if (!user) {
                return res.status(401).json({ message: 'User not found' });
            }

            req.userId = user._id.toString();
            req.user = user;
            next();
        } catch (error) {
            return res.status(401).json({ message: 'Token is not valid' });
        }
    };
}

const defaultAuthMiddleware = createAuthMiddleware();

export const auth = defaultAuthMiddleware;
export const authenticateToken = defaultAuthMiddleware;
