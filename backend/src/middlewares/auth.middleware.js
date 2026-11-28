const prisma = require('../config/database');
const MESSAGES = require('../constants/messages');
const { sendError } = require('../helpers/response.helper');

const isAuthenticated = async (req, res, next) => {
  try {
    if (!req.session || !req.session.userId) {
      return sendError(res, {
        statusCode: 401,
        message: MESSAGES.UNAUTHORIZED,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.session.userId },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      req.session.destroy(() => {});
      return sendError(res, {
        statusCode: 401,
        message: MESSAGES.UNAUTHORIZED,
      });
    }

    if (!user.isActive) {
      req.session.destroy(() => {});
      return sendError(res, {
        statusCode: 403,
        message: MESSAGES.ACCOUNT_INACTIVE,
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  isAuthenticated,
};