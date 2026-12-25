const { User } = require('../../models');
const { Op } = require('sequelize');
const findByUsername = (username) => User.findOne({ where: { username }, attributes: ['id'] });
const findByEmail = (email) => User.findOne({ where: { email }, attributes: ['id'] });
const createUser = (values) => User.create(values);
module.exports = { findByUsername, findByEmail, createUser };
