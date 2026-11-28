const keanggotaanService = require('../services/keanggotaan.service');
const { sendSuccess } = require('../helpers/response.helper');

const getAll = async (req, res, next) => {
  try {
    const data = await keanggotaanService.getAllAnggota({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    return sendSuccess(res, {
      message: 'Daftar anggota berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await keanggotaanService.getAnggotaById({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Detail anggota berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await keanggotaanService.updateDataAnggota({
      id: Number(req.params.id),
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Data anggota berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const data = await keanggotaanService.updateStatusAnggota({
      id: Number(req.params.id),
      status: req.body.status,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: `Status keanggotaan berhasil diubah menjadi ${req.body.status}.`,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAll,
  getById,
  update,
  updateStatus,
};