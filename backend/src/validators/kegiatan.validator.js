const { sendError } = require('../helpers/response.helper');
const MESSAGES = require('../constants/messages');
const { STATUS_KEGIATAN } = require('../constants/status');

const validateCreateKegiatan = (req, res, next) => {
  const { ekstrakurikuler_id, nama, tanggal, status } = req.body;
  const errors = [];

  if (!ekstrakurikuler_id || Number.isNaN(Number(ekstrakurikuler_id))) {
    errors.push({ field: 'ekstrakurikuler_id', message: 'Ekstrakurikuler wajib dipilih.' });
  }

  if (!nama || typeof nama !== 'string' || !nama.trim()) {
    errors.push({ field: 'nama', message: 'Nama kegiatan wajib diisi.' });
  }

  if (!tanggal || Number.isNaN(new Date(tanggal).getTime())) {
    errors.push({ field: 'tanggal', message: 'Tanggal dan waktu kegiatan wajib diisi dengan format valid.' });
  }

  if (status !== undefined && !Object.values(STATUS_KEGIATAN).includes(status)) {
    errors.push({
      field: 'status',
      message: 'Status kegiatan harus RENCANA, BERLANGSUNG, SELESAI, atau DIBATALKAN.',
    });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.ekstrakurikuler_id = Number(ekstrakurikuler_id);
  req.body.nama = nama.trim();
  return next();
};

const validateUpdateKegiatan = (req, res, next) => {
  const { nama, tanggal, status } = req.body;
  const errors = [];

  if (!nama || typeof nama !== 'string' || !nama.trim()) {
    errors.push({ field: 'nama', message: 'Nama kegiatan wajib diisi.' });
  }

  if (!tanggal || Number.isNaN(new Date(tanggal).getTime())) {
    errors.push({ field: 'tanggal', message: 'Tanggal dan waktu kegiatan wajib diisi dengan format valid.' });
  }

  if (status !== undefined && !Object.values(STATUS_KEGIATAN).includes(status)) {
    errors.push({
      field: 'status',
      message: 'Status kegiatan harus RENCANA, BERLANGSUNG, SELESAI, atau DIBATALKAN.',
    });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.nama = nama.trim();
  return next();
};

const validateStatusKegiatan = (req, res, next) => {
  const { status } = req.body;

  if (!Object.values(STATUS_KEGIATAN).includes(status)) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [
        {
          field: 'status',
          message: 'Status kegiatan harus RENCANA, BERLANGSUNG, SELESAI, atau DIBATALKAN.',
        },
      ],
    });
  }

  return next();
};

module.exports = {
  validateCreateKegiatan,
  validateUpdateKegiatan,
  validateStatusKegiatan,
};