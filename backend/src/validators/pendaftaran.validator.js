const { sendError } = require('../helpers/response.helper');
const MESSAGES = require('../constants/messages');
const { JENIS_KELAMIN } = require('../constants/status');

const validatePendaftaranPayload = (req, res, next) => {
  const { nama, nis, kelas, jenis_kelamin, nomor_hp, ekstrakurikuler_id } = req.body;
  const errors = [];

  if (!nama || typeof nama !== 'string' || !nama.trim()) {
    errors.push({ field: 'nama', message: 'Nama lengkap wajib diisi.' });
  }

  if (!nis || typeof nis !== 'string' || !nis.trim()) {
    errors.push({ field: 'nis', message: 'NIS wajib diisi.' });
  } else if (!/^[0-9A-Za-z-]+$/.test(nis.trim())) {
    errors.push({ field: 'nis', message: 'Format NIS tidak valid.' });
  }

  if (!kelas || typeof kelas !== 'string' || !kelas.trim()) {
    errors.push({ field: 'kelas', message: 'Kelas wajib diisi.' });
  }

  if (!Object.values(JENIS_KELAMIN).includes(jenis_kelamin)) {
    errors.push({ field: 'jenis_kelamin', message: 'Jenis kelamin wajib dipilih (L atau P).' });
  }

  if (!nomor_hp || typeof nomor_hp !== 'string' || !nomor_hp.trim()) {
    errors.push({ field: 'nomor_hp', message: 'Nomor HP wajib diisi.' });
  } else if (!/^(08|\+628|628)[0-9]{7,13}$/.test(nomor_hp.trim().replace(/[\s-]/g, ''))) {
    errors.push({ field: 'nomor_hp', message: 'Format nomor HP Indonesia tidak valid (contoh: 081234567890).' });
  }

  if (!ekstrakurikuler_id || Number.isNaN(Number(ekstrakurikuler_id))) {
    errors.push({ field: 'ekstrakurikuler_id', message: 'Ekstrakurikuler wajib dipilih.' });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.nama = nama.trim();
  req.body.nis = nis.trim();
  req.body.kelas = kelas.trim();
  req.body.nomor_hp = nomor_hp.trim().replace(/[\s-]/g, '');
  req.body.ekstrakurikuler_id = Number(ekstrakurikuler_id);

  return next();
};

const validateUpdateDataPendaftaran = (req, res, next) => {
  const { nama, nis, kelas, jenis_kelamin, nomor_hp } = req.body;
  const errors = [];

  if (!nama || typeof nama !== 'string' || !nama.trim()) {
    errors.push({ field: 'nama', message: 'Nama lengkap wajib diisi.' });
  }

  if (!nis || typeof nis !== 'string' || !nis.trim()) {
    errors.push({ field: 'nis', message: 'NIS wajib diisi.' });
  }

  if (!kelas || typeof kelas !== 'string' || !kelas.trim()) {
    errors.push({ field: 'kelas', message: 'Kelas wajib diisi.' });
  }

  if (!Object.values(JENIS_KELAMIN).includes(jenis_kelamin)) {
    errors.push({ field: 'jenis_kelamin', message: 'Jenis kelamin wajib dipilih (L atau P).' });
  }

  if (!nomor_hp || typeof nomor_hp !== 'string' || !nomor_hp.trim()) {
    errors.push({ field: 'nomor_hp', message: 'Nomor HP wajib diisi.' });
  } else if (!/^(08|\+628|628)[0-9]{7,13}$/.test(nomor_hp.trim().replace(/[\s-]/g, ''))) {
    errors.push({ field: 'nomor_hp', message: 'Format nomor HP tidak valid.' });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.nama = nama.trim();
  req.body.nis = nis.trim();
  req.body.kelas = kelas.trim();
  req.body.nomor_hp = nomor_hp.trim().replace(/[\s-]/g, '');

  return next();
};

module.exports = {
  validatePendaftaranPayload,
  validateUpdateDataPendaftaran,
};