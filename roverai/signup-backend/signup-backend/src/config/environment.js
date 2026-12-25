const dotenv = require("dotenv");
dotenv.config();
function numberFromEnv(name, fallback) {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isFinite(value) || value < 0)
    throw new Error(`${name} must be a non-negative number`);
  return value;
}
module.exports = {
  port: numberFromEnv("PORT", 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: numberFromEnv("DB_PORT", 3306),
    name: process.env.DB_NAME || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    poolMax: numberFromEnv("DB_POOL_MAX", 10),
    poolMin: numberFromEnv("DB_POOL_MIN", 0),
  },
  redis: {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: numberFromEnv("REDIS_PORT", 6379),
    password: process.env.REDIS_PASSWORD || undefined,
    url: process.env.REDIS_URL || undefined,
    ttlSeconds: numberFromEnv("REDIS_TTL_SECONDS", 30),
  },
  bcryptRounds: numberFromEnv("BCRYPT_ROUNDS", 12),
};
