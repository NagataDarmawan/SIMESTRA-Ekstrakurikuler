const { sendError } = require('../helpers/response.helper');
const MESSAGES = require('../constants/messages');

const validateIdentityFields = (nama, email) => {
  const errors = [];

  if (!nama || typeof nama !== 'string' || !nama.trim()) {
    errors.push({ field: 'nama', message: 'Nama lengkap wajib diisi.' });
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.push({ field: 'email', message: 'Email wajib diisi.' });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push({ field: 'email', message: 'Format email tidak valid.' });
  }

  return errors;
};

const validateCreatePengelola = (req, res, next) => {
  const { nama, email, password, ekskul_ids } = req.body;
  const errors = validateIdentityFields(nama, email);

  if (!password || typeof password !== 'string' || password.trim().length < 6) {
    errors.push({ field: 'password', message: 'Password wajib diisi minimal 6 karakter.' });
  }

  if (ekskul_ids !== undefined) {
    if (!Array.isArray(ekskul_ids)) {
      errors.push({ field: 'ekskul_ids', message: 'ekskul_ids harus berupa array ID ekstrakurikuler.' });
    } else if (ekskul_ids.length > 1) {
      errors.push({ field: 'ekskul_ids', message: 'Satu akun pengelola hanya dapat ditugaskan ke maksimal 1 ekstrakurikuler.' });
    }
  }

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.nama = nama.trim();
  req.body.email = email.trim().toLowerCase();
  return next();
};

const validateUpdatePengelola = (req, res, next) => {
  const { nama, email } = req.body;
  const errors = validateIdentityFields(nama, email);

  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.nama = nama.trim();
  req.body.email = email.trim().toLowerCase();
  return next();
};

const validateResetPassword = (req, res, next) => {
  const { new_password } = req.body;

  if (!new_password || typeof new_password !== 'string' || new_password.trim().length < 6) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'new_password', message: 'Password baru wajib diisi minimal 6 karakter.' }],
    });
  }

  return next();
};

const validateStatusPengelola = (req, res, next) => {
  const { is_active } = req.body;

  if (typeof is_active !== 'boolean') {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'is_active', message: 'Status is_active harus berupa boolean (true/false).' }],
    });
  }

  return next();
};

const validatePenugasanPengelola = (req, res, next) => {
  const { ekskul_ids } = req.body;

  if (!Array.isArray(ekskul_ids)) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'ekskul_ids', message: 'ekskul_ids wajib berupa array ID ekstrakurikuler.' }],
    });
  }

  if (ekskul_ids.length > 1) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'ekskul_ids', message: 'Satu akun pengelola hanya dapat ditugaskan ke maksimal 1 ekstrakurikuler.' }],
    });
  }

  return next();
};

module.exports = {
  validateCreatePengelola,
  validateUpdatePengelola,
  validateResetPassword,
  validateStatusPengelola,
  validatePenugasanPengelola,
};