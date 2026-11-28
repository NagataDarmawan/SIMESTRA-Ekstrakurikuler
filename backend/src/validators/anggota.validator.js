const { sendError } = require('../helpers/response.helper');
const MESSAGES = require('../constants/messages');
const { JENIS_KELAMIN, STATUS_KEANGGOTAAN } = require('../constants/status');

const validateUpdateAnggota = (req, res, next) => {
  const { nama, nis, kelas, jenis_kelamin, nomor_hp } = req.body;
  const errors = [];

  if (!nama || typeof nama !== 'string' || !nama.trim()) {
    errors.push({ field: 'nama', message: 'Nama lengkap siswa wajib diisi.' });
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

const validateStatusAnggota = (req, res, next) => {
  const { status } = req.body;

  if (!Object.values(STATUS_KEANGGOTAAN).includes(status)) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'status', message: 'Status keanggotaan harus AKTIF atau TIDAK_AKTIF.' }],
    });
  }

  return next();
};

module.exports = {
  validateUpdateAnggota,
  validateStatusAnggota,
};