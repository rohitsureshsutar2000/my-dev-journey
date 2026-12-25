const { createClient } = require('redis');
const env = require('./environment');
let client;
let isReady = false;
function getRedisClient() {
  if (!client) {
    client = createClient(env.redis.url ? { url: env.redis.url } : { socket: { host: env.redis.host, port: env.redis.port }, password: env.redis.password });
    client.on('ready', () => { isReady = true; console.info('Redis connected'); });
    client.on('end', () => { isReady = false; });
    client.on('error', (error) => { isReady = false; console.warn('Redis unavailable; cache will be bypassed:', error.message); });
  }
  return client;
}
async function connectRedis() {
  const redis = getRedisClient();
  if (!redis.isOpen) { try { await redis.connect(); } catch (error) { isReady = false; console.warn('Redis connection failed; continuing without cache:', error.message); } }
  return isReady;
}
function redisIsReady() { return Boolean(client && client.isReady && isReady); }
async function closeRedis() { if (client?.isOpen) await client.quit(); isReady = false; }
module.exports = { getRedisClient, connectRedis, redisIsReady, closeRedis };
