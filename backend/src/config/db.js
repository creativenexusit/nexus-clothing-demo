const mongoose = require('mongoose');
const logger = require('../utils/logger');

const MONGO_OPTIONS = {
  serverSelectionTimeoutMS: 30000, // 30s — Atlas needs time to elect primary
  socketTimeoutMS: 60000,
  connectTimeoutMS: 30000,
  maxPoolSize: 10,
  heartbeatFrequencyMS: 10000,
};

const connectDB = async (retries = 5, delay = 5000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, MONGO_OPTIONS);
      logger.info(`MongoDB Connected: ${conn.connection.host}`);
      return; // success — exit loop
    } catch (error) {
      logger.error(`MongoDB attempt ${attempt}/${retries} failed: ${error.message}`);
      if (attempt === retries) {
        logger.error('All MongoDB connection attempts failed. Exiting.');
        process.exit(1);
      }
      logger.info(`Retrying in ${delay / 1000}s...`);
      await new Promise(res => setTimeout(res, delay));
    }
  }
};

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  logger.info('MongoDB reconnected');
});

module.exports = connectDB;
