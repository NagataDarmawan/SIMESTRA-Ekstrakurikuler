const express = require('express');
const pendaftaranController = require('../controllers/pendaftaran.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul, verifyEkskulAccess } = require('../middlewares/assignment.middleware');
const {
  validatePendaftaranPayload,
  validateUpdateDataPendaftaran,
} = require('../validators/pendaftaran.validator');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);

router.get('/', pendaftaranController.getAll);
router.get('/:id', pendaftaranController.getById);
router.post(
  '/manual',
  validatePendaftaranPayload,
  verifyEkskulAccess('body', 'ekstrakurikuler_id'),
  pendaftaranController.daftarManual
);
router.put('/:id', validateUpdateDataPendaftaran, pendaftaranController.update);
router.patch('/:id/terima', pendaftaranController.terima);
router.patch('/:id/tolak', pendaftaranController.tolak);

module.exports = router;