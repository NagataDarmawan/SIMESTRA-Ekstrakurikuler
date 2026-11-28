const express = require('express');
const laporanController = require('../controllers/laporan.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);

router.get('/:jenis', laporanController.preview);
router.get('/:jenis/export/excel', laporanController.exportExcel);
router.get('/:jenis/export/pdf', laporanController.exportPdf);

module.exports = router;