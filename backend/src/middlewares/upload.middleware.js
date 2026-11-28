const multer = require('multer');
const uploadConfig = require('../config/multer');
const { sendError } = require('../helpers/response.helper');

const createSingleUploadMiddleware = (fieldName) => (req, res, next) => {
  const upload = uploadConfig.single(fieldName);

  upload(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return sendError(res, {
          statusCode: 400,
          message: 'Ukuran file maksimal 5 MB.',
        });
      }
      return sendError(res, {
        statusCode: 400,
        message: `Gagal mengunggah file: ${err.message}`,
      });
    }

    return sendError(res, {
      statusCode: err.statusCode || 400,
      message: err.message || 'File tidak valid.',
    });
  });
};

const handleSingleDokumentasiUpload = createSingleUploadMiddleware('file');
const handleSingleEkskulFotoUpload = createSingleUploadMiddleware('foto');

module.exports = {
  handleSingleDokumentasiUpload,
  handleSingleEkskulFotoUpload,
};