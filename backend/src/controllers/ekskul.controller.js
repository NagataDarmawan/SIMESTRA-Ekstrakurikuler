const ekskulService = require('../services/ekskul.service');
const { sendSuccess } = require('../helpers/response.helper');

const getUploadedFileUrl = (file) => {
  if (!file) return undefined;
  const normalized = file.path.replace(/\\/g, '/');
  const uploadsIndex = normalized.indexOf('/uploads/');
  return uploadsIndex !== -1
    ? normalized.slice(uploadsIndex)
    : `/uploads/${file.filename}`;
};

const getAll = async (req, res, next) => {
  try {
    const data = await ekskulService.getAllEkskul({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      search: req.query.search,
      status: req.query.status,
    });

    return sendSuccess(res, {
      message: 'Daftar ekstrakurikuler berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await ekskulService.getEkskulById(id);

    return sendSuccess(res, {
      message: 'Detail ekstrakurikuler berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const fotoUrl = getUploadedFileUrl(req.file);
    const payload = {
      ...req.body,
      ...(fotoUrl ? { foto_url: fotoUrl } : {}),
    };

    const data = await ekskulService.createEkskul(payload);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Ekstrakurikuler berhasil ditambahkan.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const fotoUrl = getUploadedFileUrl(req.file);
    const payload = {
      ...req.body,
      ...(fotoUrl ? { foto_url: fotoUrl } : {}),
    };

    const data = await ekskulService.updateEkskul(id, payload);
    return sendSuccess(res, {
      message: 'Data ekstrakurikuler berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await ekskulService.updateStatusEkskul(id, req.body.status);
    return sendSuccess(res, {
      message: `Status ekstrakurikuler berhasil diubah menjadi ${req.body.status}.`,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const assignPengelola = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = await ekskulService.assignPengelolaToEkskul(id, req.body.user_ids);
    return sendSuccess(res, {
      message: 'Penugasan pengelola ekstrakurikuler berhasil diperbarui.',
      data,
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
  assignPengelola,
};