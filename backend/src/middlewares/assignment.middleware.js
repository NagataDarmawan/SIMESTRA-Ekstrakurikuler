const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const { sendError } = require('../helpers/response.helper');

const attachAssignedEkskul = async (req, res, next) => {
  try {
    if (!req.user) {
      return sendError(res, {
        statusCode: 401,
        message: MESSAGES.UNAUTHORIZED,
      });
    }

    if (req.user.role === ROLES.SUPERADMIN) {
      req.assignedEkskulIds = null; // null menandakan akses penuh semua ekskul
      return next();
    }

    const assignments = await prisma.pengelolaEkskul.findMany({
      where: { userId: req.user.id },
      select: { ekstrakurikulerId: true },
    });

    req.assignedEkskulIds = assignments.map((item) => item.ekstrakurikulerId);
    return next();
  } catch (error) {
    return next(error);
  }
};

const verifyEkskulAccess = (source = 'params', fieldName = 'id') => {
  return (req, res, next) => {
    if (req.user.role === ROLES.SUPERADMIN) {
      return next();
    }

    const rawId = req[source]?.[fieldName];
    const ekskulId = Number(rawId);

    if (!ekskulId || !req.assignedEkskulIds?.includes(ekskulId)) {
      return sendError(res, {
        statusCode: 403,
        message: MESSAGES.FORBIDDEN_EKSKUL,
      });
    }

    return next();
  };
};

module.exports = {
  attachAssignedEkskul,
  verifyEkskulAccess,
};