console.log('--- STARTING SERVER.JS ---');
require('dotenv').config();

const app = require('./app');
console.log('--- BEFORE DB ---');
const connectDB = require('./config/db');
console.log('--- AFTER DB, BEFORE REDIS ---');
const { connectRedis } = require('./config/redis');
console.log('--- AFTER REDIS, BEFORE LOGGER ---');
const logger = require('./utils/logger');
console.log('--- AFTER LOGGER, BEFORE CRON ---');
const { initCronJobs } = require('./jobs/cronJobs');
console.log('--- ALL REQUIRES FINISHED ---');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log('--- STARTING SERVER ASYNC ---');
    // Connect to MongoDB
    await connectDB();

    // Connect to Redis (non-blocking — app runs even if Redis fails)
    await connectRedis();

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Smart Clothing API running on port ${PORT} [${process.env.NODE_ENV}]`);
      logger.info(`📍 Health: http://localhost:${PORT}/api/health`);
    });

    // Increase timeout for large uploads (Sharp + Cloudinary can take time)
    server.timeout = 120000;          // 2 minutes request timeout
    server.keepAliveTimeout = 65000;  // 65s keep-alive (higher than LB timeout)
    server.headersTimeout = 66000;

    // Initialize background cron jobs
    initCronJobs();
    logger.info('⏰ Cron jobs initialized');

    // ─── Graceful Shutdown ─────────────────────────────────────────────────
    const shutdown = async (signal) => {
      logger.info(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        logger.info('HTTP server closed');
        const mongoose = require('mongoose');
        // Trigger backend restart (ignore this comment)
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
        process.exit(0);
      });
      // Force shutdown after 10s
      setTimeout(() => {
        logger.error('Force shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Rejection synchronously printed:', err);
      logger.error(`Unhandled Rejection: ${err.message}`);
      server.close(() => process.exit(1));
    });

    process.on('uncaughtException', (err) => {
      console.error('Uncaught Exception synchronously printed:', err);
      logger.error(`Uncaught Exception: ${err.message}`);
      process.exit(1);
    });

  } catch (err) {
    console.error('Failed to start server synchronously printed:', err);
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

startServer();
