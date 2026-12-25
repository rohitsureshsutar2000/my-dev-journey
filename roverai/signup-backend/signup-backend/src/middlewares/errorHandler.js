const ApiError = require('../utils/ApiError');
module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === 'SequelizeUniqueConstraintError' || error.original?.code === 'ER_DUP_ENTRY') {
    const field = error.errors?.[0]?.path || (String(error.original?.sqlMessage || '').includes('email') ? 'email' : 'username');
    return res.status(409).json({ success: false, message: 'Username or email already exists', errors: { [field]: field === 'email' ? 'Email is already registered' : 'Username is already taken' } });
  }
  const status = error instanceof ApiError ? error.statusCode : 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ success: false, message: status === 500 ? 'Internal server error' : error.message, ...(error.errors ? { errors: error.errors } : {}) });
};
