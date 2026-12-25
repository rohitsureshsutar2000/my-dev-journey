const bcrypt = require('bcrypt');
const env = require('../../config/environment');
const dao = require('./auth.dao');
const { getRedisClient, redisIsReady } = require('../../config/redis');
const ApiError = require('../../utils/ApiError');

const normalizeUsername = (value) => value.trim().toLowerCase();
const normalizeEmail = (value) => value.trim().toLowerCase();
const cacheKey = (field, value) => `${field}:availability:${value}`;

async function getCachedAvailability(field, value) {
  if (!redisIsReady()) return null;
  try { const cached = await getRedisClient().get(cacheKey(field, value)); return cached === null ? null : cached === '1'; }
  catch (error) { console.warn('Redis read failed; querying MySQL:', error.message); return null; }
}
async function setCachedAvailability(field, value, available) {
  if (!redisIsReady()) return;
  try { await getRedisClient().set(cacheKey(field, value), available ? '1' : '0', { EX: env.redis.ttlSeconds }); }
  catch (error) { console.warn('Redis write failed; bypassing cache:', error.message); }
}
async function invalidateAvailability(field, value) {
  if (!redisIsReady()) return;
  try { await getRedisClient().del(cacheKey(field, value)); }
  catch (error) { console.warn('Redis invalidation failed:', error.message); }
}
async function checkAvailability(field, rawValue) {
  const value = field === 'username' ? normalizeUsername(rawValue) : normalizeEmail(rawValue);
  const cached = await getCachedAvailability(field, value);
  if (cached !== null) return cached;
  const existing = field === 'username' ? await dao.findByUsername(value) : await dao.findByEmail(value);
  const available = !existing;
  await setCachedAvailability(field, value, available);
  return available;
}
async function signup(payload) {
  const username = normalizeUsername(payload.username);
  const email = normalizeEmail(payload.email);
  // Availability pre-check gives a friendly response; unique indexes resolve concurrent races.
  const [usernameAvailable, emailAvailable] = await Promise.all([checkAvailability('username', username), checkAvailability('email', email)]);
  const errors = {};
  if (!usernameAvailable) errors.username = 'Username is already taken';
  if (!emailAvailable) errors.email = 'Email is already registered';
  if (Object.keys(errors).length) throw new ApiError(409, 'Username or email already exists', errors);
  const passwordHash = await bcrypt.hash(payload.password, env.bcryptRounds);
  const user = await dao.createUser({ username, email, password: passwordHash });
  // Invalidation is best effort. A stale positive availability cache can only affect UX;
  // signup always writes through to MySQL and unique indexes prevent duplicate accounts.
  await Promise.all([invalidateAvailability('username', username), invalidateAvailability('email', email)]);
  return { id: String(user.id), username: user.username };
}
module.exports = { checkAvailability, signup };
