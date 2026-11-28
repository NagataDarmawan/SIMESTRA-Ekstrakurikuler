const { sendError } = require('../helpers/response.helper');
const MESSAGES = require('../constants/messages');
const { STATUS_EKSKUL } = require('../constants/status');

const validateEkskulPayload = (req, res, next) => {
  const { nama, kategori, status } = req.body;
  const errors = [];

  if (!nama || typeof nama !== 'string' || !nama.trim()) {
    errors.push({ field: 'nama', message: 'Nama ekstrakurikuler wajib diisi.' });
  }

  if (!kategori || typeof kategori !== 'string' || !kategori.trim()) {
    errors.push({ field: 'kategori', message: 'Kategori ekstrakurikuler wajib diisi.' });
  }

  if (status !== undefined && !Object.values(STATUS_EKSKUL).includes(status)) {
    errors.push({ field: 'status', message: 'Status harus AKTIF atau TIDAK_AKTIF.' });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.nama = nama.trim();
  req.body.kategori = kategori.trim();
  return next();
};

const validateEkskulStatus = (req, res, next) => {
  const { status } = req.body;

  if (!Object.values(STATUS_EKSKUL).includes(status)) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'status', message: 'Status harus AKTIF atau TIDAK_AKTIF.' }],
    });
  }

  return next();
};

const validateAssignPengelolaToEkskul = (req, res, next) => {
  const { user_ids } = req.body;

  if (!Array.isArray(user_ids)) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'user_ids', message: 'user_ids wajib berupa array ID akun Pengelola.' }],
    });
  }

  return next();
};

module.exports = {
  validateEkskulPayload,
  validateEkskulStatus,
  validateAssignPengelolaToEkskul,
};