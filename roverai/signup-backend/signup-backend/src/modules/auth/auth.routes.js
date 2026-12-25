const router = require('express').Router();
const controller = require('./auth.controller');
const { checkUsernameRules, checkEmailRules, signupRules } = require('./auth.validator');
const validate = require('../../middlewares/validationHandler');
router.post('/check-username', checkUsernameRules, validate, controller.checkUsername);
router.post('/check-email', checkEmailRules, validate, controller.checkEmail);
router.post('/signup', signupRules, validate, controller.signup);
module.exports = router;
