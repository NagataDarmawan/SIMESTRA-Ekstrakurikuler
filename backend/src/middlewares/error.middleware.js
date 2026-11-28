const MESSAGES = require('../constants/messages');
const { sendError } = require('../helpers/response.helper');

const notFoundHandler = (req, res) => {
  return sendError(res, {
    statusCode: 404,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
};

const globalErrorHandler = (err, req, res, next) => {
  console.error('[ERROR]:', err);

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? MESSAGES.SERVER_ERROR
      : err.message || MESSAGES.SERVER_ERROR;

  return sendError(res, {
    statusCode,
    message,
    errors: err.errors || null,
  });
};

module.exports = {
  notFoundHandler,
  globalErrorHandler,
};