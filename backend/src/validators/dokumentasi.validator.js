const { sendError } = require('../helpers/response.helper');
const { deletePhysicalFile } = require('../helpers/file.helper');
const MESSAGES = require('../constants/messages');

const validateUploadDokumentasi = async (req, res, next) => {
  const { judul } = req.body;
  const errors = [];

  if (!req.file) {
    errors.push({ field: 'file', message: 'File dokumentasi wajib diunggah.' });
  }

  if (!judul || typeof judul !== 'string' || !judul.trim()) {
    errors.push({ field: 'judul', message: 'Judul dokumentasi wajib diisi.' });
  }

  if (errors.length > 0) {
    if (req.file) {
      await deletePhysicalFile(`/uploads/dokumentasi/${req.file.filename}`);
    }
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  req.body.judul = judul.trim();
  return next();
};

const validateUpdateDokumentasi = (req, res, next) => {
  const { judul } = req.body;

  if (!judul || typeof judul !== 'string' || !judul.trim()) {
    return sendError(res, {
      statusCode: 400,
      message: MESSAGES.VALIDATION_ERROR,
      errors: [{ field: 'judul', message: 'Judul dokumentasi wajib diisi.' }],
    });
  }

  req.body.judul = judul.trim();
  return next();
};

module.exports = {
  validateUploadDokumentasi,
  validateUpdateDokumentasi,
};