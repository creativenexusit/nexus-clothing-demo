const Redis = require('ioredis');
const logger = require('../utils/logger');

let redis = null;

/**
 * Connect to Redis.
 * The app runs normally even if Redis is unreachable — every cache
 * helper safely falls back to a no-op / null so the request pipeline
 * never breaks.
 */
const connectRedis = async () => {
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

    redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 5) {
          logger.warn('[Redis] Max retry attempts reached — running without cache');
          return null; // stop retrying
        }
        return Math.min(times * 200, 2000);
      },
      enableOfflineQueue: false, // fail fast when disconnected
      lazyConnect: true,
    });

    // Attach lifecycle listeners
    redis.on('connect', () => logger.info('[Redis] Connected successfully'));
    redis.on('ready', () => logger.info('[Redis] Ready to accept commands'));
    redis.on('error', (err) => logger.error(`[Redis] Error: ${err.message}`));
    redis.on('close', () => logger.warn('[Redis] Connection closed'));

    await redis.connect();
  } catch (err) {
    logger.warn(`[Redis] Could not connect: ${err.message} — running without cache`);
    redis = null;
  }
};

/**
 * Return the raw ioredis instance (or null if unavailable).
 */
const getRedis = () => redis;

// ─── Safe Cache Helpers ──────────────────────────────────────────────────────
// Every helper wraps its logic in try/catch so that a Redis outage
// NEVER crashes the application — it simply falls back to no-cache behaviour.

/**
 * Store a JSON-serialisable value under `key` with an optional TTL (seconds).
 */
const cacheSet = async (key, value, ttlSeconds = 300) => {
  try {
    if (!redis || redis.status !== 'ready') return;
    const serialised = JSON.stringify(value);
    if (ttlSeconds > 0) {
      await redis.set(key, serialised, 'EX', ttlSeconds);
    } else {
      await redis.set(key, serialised);
    }
  } catch (err) {
    logger.error(`[Redis] cacheSet failed for "${key}": ${err.message}`);
  }
};

/**
 * Retrieve and JSON-parse the value stored at `key`.
 * Returns `null` when the key is missing or Redis is down.
 */
const cacheGet = async (key) => {
  try {
    if (!redis || redis.status !== 'ready') return null;
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    logger.error(`[Redis] cacheGet failed for "${key}": ${err.message}`);
    return null;
  }
};

/**
 * Delete a single key.
 */
const cacheDel = async (key) => {
  try {
    if (!redis || redis.status !== 'ready') return;
    await redis.del(key);
  } catch (err) {
    logger.error(`[Redis] cacheDel failed for "${key}": ${err.message}`);
  }
};

/**
 * Delete all keys matching a glob `pattern` (e.g. "products:*").
 * Uses SCAN to avoid blocking the server (safe for production).
 */
const cacheDelPattern = async (pattern) => {
  try {
    if (!redis || redis.status !== 'ready') return;

    let cursor = '0';
    do {
      const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } while (cursor !== '0');
  } catch (err) {
    logger.error(`[Redis] cacheDelPattern failed for "${pattern}": ${err.message}`);
  }
};

module.exports = { connectRedis, getRedis, cacheSet, cacheGet, cacheDel, cacheDelPattern };
