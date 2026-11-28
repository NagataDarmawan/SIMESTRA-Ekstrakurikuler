const pengurusService = require('../services/pengurus.service');
const { sendSuccess } = require('../helpers/response.helper');

const index = async (req, res, next) => {
  try {
    const data = await pengurusService.getAllPengurus({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    return sendSuccess(res, {
      message: 'Daftar struktur organisasi berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const store = async (req, res, next) => {
  try {
    const data = await pengurusService.createPengurus({
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Pengurus berhasil ditambahkan ke struktur organisasi.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await pengurusService.updatePengurus({
      id: Number(req.params.id),
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Data pengurus berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const destroy = async (req, res, next) => {
  try {
    await pengurusService.deletePengurus({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Pengurus berhasil dihapus dari struktur organisasi.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  index,
  store,
  update,
  destroy,
};