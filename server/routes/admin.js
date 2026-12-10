import express from 'express';
import mongoose from 'mongoose';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';
import Habit from '../models/Habit.js';
import DailyLog from '../models/DailyLog.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getAuthenticatedAdminId(req) {
    return (req.user?._id ?? req.userId)?.toString() || '';
}

function isValidObjectId(id) {
    return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

/**
 * Middleware verifying the authenticated user holds admin role in the database.
 */
export const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin only.' });
    }
};

/**
 * Builds the Admin API router with injectable models/middleware for testing.
 */
export function createAdminRouter({
    UserModel = User,
    HabitModel = Habit,
    DailyLogModel = DailyLog,
    authMiddleware = authenticateToken,
} = {}) {
    const router = express.Router();

    // Get all users (admin only)
    router.get('/users', authMiddleware, isAdmin, async (req, res) => {
        try {
            const users = await UserModel.find()
                .select('-password')
                .sort({ createdAt: -1 });

            res.json(users);
        } catch (error) {
            console.error('Get users error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    // Get platform statistics (admin only)
    router.get('/stats', authMiddleware, isAdmin, async (req, res) => {
        try {
            const totalUsers = await UserModel.countDocuments();
            const totalHabits = await HabitModel.countDocuments();
            const totalLogs = await DailyLogModel.countDocuments();
            const completedLogs = await DailyLogModel.countDocuments({ completed: true });

            // Get users registered in last 7 days
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const newUsers = await UserModel.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

            // Get active users (users with logs in last 7 days)
            const activeUserIds = await DailyLogModel.distinct('userId', {
                date: { $gte: sevenDaysAgo.toISOString().split('T')[0] }
            });
            const activeUsers = activeUserIds.length;

            // Top habits by category
            const habitsByCategory = await HabitModel.aggregate([
                {
                    $group: {
                        _id: '$category',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]);

            // Average completion rate
            const completionRate = totalLogs > 0 ? ((completedLogs / totalLogs) * 100).toFixed(1) : 0;

            res.json({
                totalUsers,
                totalHabits,
                totalLogs,
                completedLogs,
                completionRate,
                newUsers,
                activeUsers,
                habitsByCategory
            });
        } catch (error) {
            console.error('Get stats error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    // Get user activity details (admin only)
    router.get('/users/:userId/activity', authMiddleware, isAdmin, async (req, res) => {
        try {
            const { userId } = req.params;
            if (!isValidObjectId(userId)) {
                return res.status(400).json({ message: 'Invalid user ID' });
            }

            const user = await UserModel.findById(userId).select('-password');
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            const habits = await HabitModel.find({ userId });
            const allLogs = await DailyLogModel.find({ userId }).sort({ date: -1 });
            const recentLogs = allLogs.slice(0, 50);

            const totalCompletions = allLogs.filter(log => log.completed).length;
            const completionRate = allLogs.length > 0 ? ((totalCompletions / allLogs.length) * 100).toFixed(1) : 0;

            res.json({
                user,
                habits,
                recentLogs,
                allLogs,
                stats: {
                    totalHabits: habits.length,
                    totalLogs: allLogs.length,
                    completedLogs: totalCompletions,
                    completionRate
                }
            });
        } catch (error) {
            console.error('Get user activity error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    // Update user details (admin only)
    router.put('/users/:userId', authMiddleware, isAdmin, async (req, res) => {
        try {
            const { userId } = req.params;
            if (!isValidObjectId(userId)) {
                return res.status(400).json({ message: 'Invalid user ID' });
            }

            const { username, email, role, level, totalXP } = req.body;
            const updateFields = {};

            if (username !== undefined) {
                if (typeof username !== 'string' || username.trim().length < 3) {
                    return res.status(400).json({ message: 'Username must be at least 3 characters' });
                }
                updateFields.username = username.trim();
            }

            if (email !== undefined) {
                if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
                    return res.status(400).json({ message: 'Please provide a valid email address' });
                }
                updateFields.email = email.trim().toLowerCase();
            }

            if (role !== undefined) {
                if (!['user', 'admin'].includes(role)) {
                    return res.status(400).json({ message: 'Invalid role' });
                }
                if (userId === getAuthenticatedAdminId(req) && role !== 'admin') {
                    return res.status(403).json({
                        message: 'Administrators cannot demote their own account.'
                    });
                }
                updateFields.role = role;
            }

            if (level !== undefined) {
                const parsedLevel = Number(level);
                if (!Number.isFinite(parsedLevel) || parsedLevel < 0) {
                    return res.status(400).json({ message: 'Level must be a non-negative number' });
                }
                updateFields.level = parsedLevel;
            }

            if (totalXP !== undefined) {
                const parsedXP = Number(totalXP);
                if (!Number.isFinite(parsedXP) || parsedXP < 0) {
                    return res.status(400).json({ message: 'Total XP must be a non-negative number' });
                }
                updateFields.totalXP = parsedXP;
            }

            if (Object.keys(updateFields).length === 0) {
                return res.status(400).json({ message: 'No valid update fields provided' });
            }

            const user = await UserModel.findByIdAndUpdate(
                userId,
                updateFields,
                { new: true, runValidators: true }
            ).select('-password');

            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            res.json(user);
        } catch (error) {
            if (error?.code === 11000) {
                return res.status(400).json({ message: 'Username or email is already in use' });
            }
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ message: error.message });
            }
            console.error('Update user error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    // Update user role (admin only)
    router.put('/users/:userId/role', authMiddleware, isAdmin, async (req, res) => {
        try {
            const { userId } = req.params;
            if (!isValidObjectId(userId)) {
                return res.status(400).json({ message: 'Invalid user ID' });
            }

            const { role } = req.body;
            if (!['user', 'admin'].includes(role)) {
                return res.status(400).json({ message: 'Invalid role' });
            }

            if (userId === getAuthenticatedAdminId(req) && role !== 'admin') {
                return res.status(403).json({
                    message: 'Administrators cannot demote their own account.'
                });
            }

            const user = await UserModel.findByIdAndUpdate(
                userId,
                { role },
                { new: true, runValidators: true }
            ).select('-password');

            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            res.json(user);
        } catch (error) {
            console.error('Update role error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    // Delete user (admin only)
    router.delete('/users/:userId', authMiddleware, isAdmin, async (req, res) => {
        try {
            const { userId } = req.params;
            if (!isValidObjectId(userId)) {
                return res.status(400).json({ message: 'Invalid user ID' });
            }

            if (userId === getAuthenticatedAdminId(req)) {
                return res.status(403).json({
                    message: 'Administrators cannot delete their own account.'
                });
            }

            const deletedUser = await UserModel.findByIdAndDelete(userId);
            if (!deletedUser) {
                return res.status(404).json({ message: 'User not found' });
            }

            // Delete user's habits and logs cleanly after confirming target user existed
            await Promise.all([
                HabitModel.deleteMany({ userId }),
                DailyLogModel.deleteMany({ userId })
            ]);

            res.json({ message: 'User and all related data deleted successfully' });
        } catch (error) {
            console.error('Delete user error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    // Get recent activity across platform (admin only)
    router.get('/recent-activity', authMiddleware, isAdmin, async (req, res) => {
        try {
            const recentLogs = await DailyLogModel.find()
                .sort({ createdAt: -1 })
                .limit(20)
                .populate('userId', 'username email')
                .populate('habitId', 'name category');

            res.json(recentLogs);
        } catch (error) {
            console.error('Get recent activity error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    });

    return router;
}

export default createAdminRouter();
