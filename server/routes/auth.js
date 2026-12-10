import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

function formatUserPayload(user) {
    return {
        _id: user._id,
        username: user.username,
        email: user.email,
        totalXP: user.totalXP,
        level: user.level,
        role: user.role,
        badges: user.badges,
        profilePicture: user.profilePicture,
        createdAt: user.createdAt,
    };
}

export function createAuthRouter({ UserModel = User, authMiddleware = auth } = {}) {
    const router = express.Router();

    // Signup
    router.post(
        '/signup',
        [
            body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
            body('email').trim().isEmail().withMessage('Please provide a valid email'),
            body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        ],
        async (req, res) => {
            try {
                if (!process.env.JWT_SECRET) {
                    return res.status(500).json({ message: 'Authentication service is misconfigured' });
                }

                const errors = validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ message: errors.array()[0].msg });
                }

                const username = req.body.username.trim();
                const email = req.body.email.trim().toLowerCase();
                const { password } = req.body;

                const existingUser = await UserModel.findOne({ $or: [{ email }, { username }] });
                if (existingUser) {
                    return res.status(400).json({ message: 'User already exists with this email or username' });
                }

                const hashedPassword = await bcrypt.hash(password, 12);

                const user = new UserModel({
                    username,
                    email,
                    password: hashedPassword,
                });

                await user.save();

                const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

                res.status(201).json({
                    token,
                    user: formatUserPayload(user),
                });
            } catch (error) {
                if (error?.code === 11000) {
                    return res.status(400).json({ message: 'User already exists with this email or username' });
                }
                console.error('Signup error:', error);
                res.status(500).json({ message: 'Server error during signup' });
            }
        }
    );

    // Login
    router.post(
        '/login',
        [
            body('email').trim().isEmail().withMessage('Please provide a valid email'),
            body('password').notEmpty().withMessage('Password is required'),
        ],
        async (req, res) => {
            try {
                if (!process.env.JWT_SECRET) {
                    return res.status(500).json({ message: 'Authentication service is misconfigured' });
                }

                const errors = validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ message: errors.array()[0].msg });
                }

                const email = req.body.email.trim().toLowerCase();
                const { password } = req.body;

                const user = await UserModel.findOne({ email });
                if (!user) {
                    return res.status(401).json({ message: 'Invalid credentials' });
                }

                const isMatch = await bcrypt.compare(password, user.password);
                if (!isMatch) {
                    return res.status(401).json({ message: 'Invalid credentials' });
                }

                const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

                res.json({
                    token,
                    user: formatUserPayload(user),
                });
            } catch (error) {
                console.error('Login error:', error);
                res.status(500).json({ message: 'Server error during login' });
            }
        }
    );

    // Get current user
    router.get('/me', authMiddleware, async (req, res) => {
        try {
            const user = await UserModel.findById(req.userId).select('-password');
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.json(user);
        } catch (error) {
            console.error('Get user error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    return router;
}

export default createAuthRouter();
