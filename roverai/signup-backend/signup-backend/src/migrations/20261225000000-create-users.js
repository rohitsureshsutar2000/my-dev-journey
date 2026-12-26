"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "users",
      {
        id: {
          type: Sequelize.BIGINT.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        username: { type: Sequelize.STRING(50), allowNull: false },
        email: { type: Sequelize.STRING(255), allowNull: false },
        password: { type: Sequelize.STRING(255), allowNull: false },
        createdAt: { type: Sequelize.DATE, allowNull: false },
        updatedAt: { type: Sequelize.DATE, allowNull: false },
      },
      { engine: "InnoDB", charset: "utf8mb4", collate: "utf8mb4_0900_ai_ci" },
    );
    await queryInterface.addIndex("users", ["username"], {
      name: "users_username_unique",
      unique: true,
    });
    await queryInterface.addIndex("users", ["email"], {
      name: "users_email_unique",
      unique: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("users");
  },
};
