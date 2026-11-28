const express = require('express');
const dokumentasiController = require('../controllers/dokumentasi.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');
const { handleSingleDokumentasiUpload } = require('../middlewares/upload.middleware');
const {
  validateUploadDokumentasi,
  validateUpdateDokumentasi,
} = require('../validators/dokumentasi.validator');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);

router.get('/kegiatan/:kegiatanId/dokumentasi', dokumentasiController.getByKegiatan);
router.post(
  '/kegiatan/:kegiatanId/dokumentasi',
  handleSingleDokumentasiUpload,
  validateUploadDokumentasi,
  dokumentasiController.upload
);
router.put('/dokumentasi/:id', validateUpdateDokumentasi, dokumentasiController.update);
router.delete('/dokumentasi/:id', dokumentasiController.remove);

module.exports = router;