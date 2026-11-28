const prestasiService = require('../services/prestasi.service');
const { sendSuccess } = require('../helpers/response.helper');

const index = async (req, res, next) => {
  try {
    const data = await prestasiService.getAllPrestasi({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    return sendSuccess(res, {
      message: 'Daftar prestasi berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const store = async (req, res, next) => {
  try {
    const data = await prestasiService.createPrestasi({
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Data prestasi berhasil ditambahkan.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await prestasiService.updatePrestasi({
      id: Number(req.params.id),
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Data prestasi berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const destroy = async (req, res, next) => {
  try {
    await prestasiService.deletePrestasi({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Data prestasi berhasil dihapus.',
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