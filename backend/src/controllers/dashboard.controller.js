const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../helpers/response.helper');

const getDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboardData({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Ringkasan dashboard berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboard,
};