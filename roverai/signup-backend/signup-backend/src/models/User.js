const { DataTypes } = require('sequelize');
module.exports = (sequelize) => sequelize.define('User', {
  id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
  username: { type: DataTypes.STRING(50), allowNull: false, unique: 'users_username_unique' },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: 'users_email_unique' },
  password: { type: DataTypes.STRING(255), allowNull: false }
}, { tableName: 'users', timestamps: true, indexes: [{ name: 'users_username_unique', unique: true, fields: ['username'] }, { name: 'users_email_unique', unique: true, fields: ['email'] }] });
