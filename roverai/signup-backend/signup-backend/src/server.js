const app = require("./app");
const env = require("./config/environment");
const sequelize = require("./config/database");
const { connectRedis, closeRedis } = require("./config/redis");
async function start() {
  try {
    await sequelize.authenticate();
    console.info("MySQL connected");
    await connectRedis(); // Redis is optional; API falls back to indexed MySQL reads.
    const server = app.listen(env.port, () =>
      console.info(`Signup API listening on http://localhost:${env.port}`),
    );
    const shutdown = async (signal) => {
      console.info(`${signal} received; shutting down`);
      server.close(async () => {
        try {
          await closeRedis();
          await sequelize.close();
          process.exit(0);
        } catch (error) {
          console.error(error);
          process.exit(1);
        }
      });
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error(
      "Unable to start server. Verify MySQL configuration and availability:",
      error.message,
    );
    process.exit(1);
  }
}
if (require.main === module) start();
module.exports = { start };
