const { sendError } = require('../helpers/response.helper');

const validateCreatePengurus = (req, res, next) => {
  const { ekstrakurikuler_id, keanggotaan_id, jabatan, urutan, periode } = req.body;
  const errors = [];

  if (!ekstrakurikuler_id || Number.isNaN(Number(ekstrakurikuler_id))) {
    errors.push({ field: 'ekstrakurikuler_id', message: 'Ekstrakurikuler wajib dipilih.' });
  }

  if (!keanggotaan_id || Number.isNaN(Number(keanggotaan_id))) {
    errors.push({ field: 'keanggotaan_id', message: 'Anggota aktif wajib dipilih.' });
  }

  if (!jabatan || typeof jabatan !== 'string' || !jabatan.trim()) {
    errors.push({ field: 'jabatan', message: 'Jabatan kepengurusan wajib diisi.' });
  } else if (jabatan.trim().length > 80) {
    errors.push({ field: 'jabatan', message: 'Jabatan maksimal 80 karakter.' });
  }

  if (urutan !== undefined && (Number.isNaN(Number(urutan)) || Number(urutan) < 1)) {
    errors.push({ field: 'urutan', message: 'Urutan tampil harus berupa angka minimal 1.' });
  }

  if (periode && typeof periode === 'string' && periode.trim().length > 30) {
    errors.push({ field: 'periode', message: 'Periode maksimal 30 karakter.' });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: 'Validasi data pengurus gagal.',
      errors,
    });
  }

  req.body = {
    ekstrakurikuler_id: Number(ekstrakurikuler_id),
    keanggotaan_id: Number(keanggotaan_id),
    jabatan: jabatan.trim(),
    urutan: urutan !== undefined ? Number(urutan) : 1,
    periode: periode ? String(periode).trim() : null,
  };

  return next();
};

const validateUpdatePengurus = (req, res, next) => {
  const { jabatan, urutan, periode } = req.body;
  const errors = [];

  if (!jabatan || typeof jabatan !== 'string' || !jabatan.trim()) {
    errors.push({ field: 'jabatan', message: 'Jabatan kepengurusan wajib diisi.' });
  } else if (jabatan.trim().length > 80) {
    errors.push({ field: 'jabatan', message: 'Jabatan maksimal 80 karakter.' });
  }

  if (urutan !== undefined && (Number.isNaN(Number(urutan)) || Number(urutan) < 1)) {
    errors.push({ field: 'urutan', message: 'Urutan tampil harus berupa angka minimal 1.' });
  }

  if (periode && typeof periode === 'string' && periode.trim().length > 30) {
    errors.push({ field: 'periode', message: 'Periode maksimal 30 karakter.' });
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: 'Validasi pembaruan pengurus gagal.',
      errors,
    });
  }

  req.body = {
    jabatan: jabatan.trim(),
    urutan: urutan !== undefined ? Number(urutan) : 1,
    periode: periode ? String(periode).trim() : null,
  };

  return next();
};

module.exports = {
  validateCreatePengurus,
  validateUpdatePengurus,
};