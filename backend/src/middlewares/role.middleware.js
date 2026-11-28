const MESSAGES = require('../constants/messages');
const { sendError } = require('../helpers/response.helper');

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, {
        statusCode: 403,
        message: MESSAGES.FORBIDDEN_ROLE,
      });
    }

    return next();
  };
};

module.exports = {
  requireRole,
};