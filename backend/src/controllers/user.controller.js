const userService = require('../services/user.service');
const { sendSuccess } = require('../helpers/response.helper');

const getAll = async (req, res, next) => {
  try {
    const data = await userService.getAllPengelola(req.query);
    return sendSuccess(res, {
      message: 'Daftar akun pengelola berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await userService.createPengelola(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Akun pengelola berhasil dibuat.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await userService.updatePengelola(id, req.body);
    return sendSuccess(res, {
      message: 'Data akun pengelola berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await userService.resetPasswordPengelola(id, req.body.new_password);
    return sendSuccess(res, {
      message: 'Password akun pengelola berhasil direset.',
    });
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await userService.updateStatusPengelola(id, req.body.is_active);
    return sendSuccess(res, {
      message: `Akun pengelola berhasil ${req.body.is_active ? 'diaktifkan' : 'dinonaktifkan'}.`,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updatePenugasan = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await userService.updatePenugasanPengelola(id, req.body.ekskul_ids);
    return sendSuccess(res, {
      message: 'Penugasan ekstrakurikuler pengelola berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAll,
  create,
  update,
  resetPassword,
  updateStatus,
  updatePenugasan,
};