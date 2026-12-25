const { body } = require('express-validator');
const usernameRules = [body('username').trim().notEmpty().withMessage('Username is required').bail().isLength({ min: 3, max: 30 }).withMessage('Username must be 3–30 characters').bail().matches(/^[a-zA-Z0-9_]+$/).withMessage('Username may contain letters, numbers, and underscores only')];
const emailRules = [body('email').trim().notEmpty().withMessage('Email is required').bail().isEmail().withMessage('Invalid email address').bail().isLength({ max: 255 }).withMessage('Email must be at most 255 characters')];
const checkUsernameRules = usernameRules;
const checkEmailRules = emailRules;
const signupRules = [...usernameRules, ...emailRules, body('password').isString().withMessage('Password is required').bail().isLength({ min: 8, max: 72 }).withMessage('Password must be 8–72 characters').bail().matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/).withMessage('Password must include uppercase, lowercase, and a number'), body('confirmPassword').notEmpty().withMessage('Password confirmation is required').bail().custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match')];
module.exports = { checkUsernameRules, checkEmailRules, signupRules };
