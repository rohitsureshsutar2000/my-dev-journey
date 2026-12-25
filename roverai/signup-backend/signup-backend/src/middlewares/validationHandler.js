const { validationResult } = require('express-validator');
module.exports = (req, res, next) => { const result = validationResult(req); if (!result.isEmpty()) { const errors = {}; for (const item of result.array()) if (!errors[item.path]) errors[item.path] = item.msg; return res.status(400).json({ success: false, message: 'Validation failed', errors }); } next(); };
