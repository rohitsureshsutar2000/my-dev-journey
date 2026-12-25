
const { Sequelize } = require("sequelize");
const env = require("./environment");

const sequelize = new Sequelize(
  env.db.name,
  env.db.user,
  env.db.password,
  {
    host: env.db.host,
    port: env.db.port,
    dialect: "mysql",

    logging: false,

    define: {
      underscored: false,
    },

    pool: {
      max: env.db.poolMax,
      min: env.db.poolMin,
      acquire: 30000,
      idle: 10000,
    },

    dialectOptions: {
      charset: "utf8mb4",
      allowPublicKeyRetrieval: true,
    },
  }
);

module.exports = sequelize;
