const kegiatanService = require('../services/kegiatan.service');
const { sendSuccess } = require('../helpers/response.helper');

const getAll = async (req, res, next) => {
  try {
    const data = await kegiatanService.getAllKegiatan({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    return sendSuccess(res, {
      message: 'Daftar kegiatan berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await kegiatanService.getKegiatanById({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Detail kegiatan berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await kegiatanService.createKegiatan({
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Kegiatan berhasil ditambahkan.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await kegiatanService.updateKegiatan({
      id: Number(req.params.id),
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Data kegiatan berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const data = await kegiatanService.updateStatusKegiatan({
      id: Number(req.params.id),
      status: req.body.status,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: `Status kegiatan berhasil diubah menjadi ${req.body.status}.`,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await kegiatanService.deleteKegiatan({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Kegiatan beserta dokumentasinya berhasil dihapus.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  updateStatus,
  remove,
};