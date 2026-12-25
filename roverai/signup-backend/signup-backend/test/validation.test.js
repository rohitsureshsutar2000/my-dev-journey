const test = require('node:test');
const assert = require('node:assert/strict');
const { body, validationResult } = require('express-validator');
const { checkUsernameRules, checkEmailRules, signupRules } = require('../src/modules/auth/auth.validator');
async function validate(rules, bodyValue) { const req = { body: bodyValue }; for (const rule of rules) await rule.run(req); return validationResult(req).array().map((item) => ({ field: item.path, message: item.msg })); }
test('rejects empty username', async () => { const errors = await validate(checkUsernameRules, { username: '' }); assert.ok(errors.some((e) => e.field === 'username')); });
test('rejects malformed email', async () => { const errors = await validate(checkEmailRules, { email: 'not-an-email' }); assert.ok(errors.some((e) => e.field === 'email')); });
test('rejects weak password', async () => { const errors = await validate(signupRules, { username: 'rohit123', email: 'rohit@example.com', password: 'password', confirmPassword: 'password' }); assert.ok(errors.some((e) => e.field === 'password')); });
test('rejects password mismatch', async () => { const errors = await validate(signupRules, { username: 'rohit123', email: 'rohit@example.com', password: 'Password@123', confirmPassword: 'Password@124' }); assert.ok(errors.some((e) => e.field === 'confirmPassword')); });
