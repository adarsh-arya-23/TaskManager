import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { createApp } from './app.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

function validateEnvironment() {
    const missing = [];
    if (!process.env.MONGODB_URI) missing.push('MONGODB_URI');
    if (!process.env.JWT_SECRET) missing.push('JWT_SECRET');

    if (missing.length > 0) {
        console.error(`❌ Missing required environment variable(s): ${missing.join(', ')}`);
        process.exit(1);
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
        console.warn('⚠️ GOOGLE_CLIENT_ID is not set; Google OAuth sign-in requests will be rejected.');
    }
}

// MongoDB Connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected Successfully');
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

// Daily streak check job
cron.schedule('0 0 * * *', async () => {
    try {
        console.log('Running daily streak check...');
    } catch (error) {
        console.error('Daily streak cron error:', error.message);
    }
});

// Start Server Logic
const startServer = async () => {
    validateEnvironment();
    await connectDB();

    const app = createApp();
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🔗 API: http://localhost:${PORT}/api`);
    });
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    process.exit(1);
});