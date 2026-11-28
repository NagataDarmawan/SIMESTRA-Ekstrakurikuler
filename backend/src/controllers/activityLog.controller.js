// src/controllers/activityLog.controller.js
const activityLogService = require('../services/activityLog.service');
const { sendSuccess } = require('../helpers/response.helper');

const getAll = async (req, res, next) => {
  try {
    const data = await activityLogService.getAllActivityLogs({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    return sendSuccess(res, {
      message: 'Log aktivitas berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getAll };