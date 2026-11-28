const { sendError } = require('../helpers/response.helper');
const MESSAGES = require('../constants/messages');

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.push({ field: 'email', message: 'Email wajib diisi.' });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push({ field: 'email', message: 'Format email tidak valid.' });
  }

  if (!password || typeof password !== 'string' || !password.trim()) {
    errors.push({ field: 'password', message: 'Password wajib diisi.' });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.email = email.trim().toLowerCase();
  return next();
};

module.exports = {
  validateLogin,
};