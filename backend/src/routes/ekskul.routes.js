const express = require('express');
const ekskulController = require('../controllers/ekskul.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');
const { attachAssignedEkskul, verifyEkskulAccess } = require('../middlewares/assignment.middleware');
const { handleSingleEkskulFotoUpload } = require('../middlewares/upload.middleware');
const ROLES = require('../constants/roles');
const {
  validateEkskulPayload,
  validateEkskulStatus,
  validateAssignPengelolaToEkskul,
} = require('../validators/ekskul.validator');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);

// Dapat diakses SUPERADMIN & PENGELOLA (Pengelola terfilter sesuai penugasan)
router.get('/', ekskulController.getAll);
router.get('/:id', verifyEkskulAccess('params', 'id'), ekskulController.getById);

// Khusus SUPERADMIN
router.post(
  '/',
  requireRole(ROLES.SUPERADMIN),
  handleSingleEkskulFotoUpload,
  validateEkskulPayload,
  ekskulController.create
);
router.put(
  '/:id',
  requireRole(ROLES.SUPERADMIN),
  handleSingleEkskulFotoUpload,
  validateEkskulPayload,
  ekskulController.update
);
router.patch('/:id/status', requireRole(ROLES.SUPERADMIN), validateEkskulStatus, ekskulController.updateStatus);
router.put('/:id/pengelola', requireRole(ROLES.SUPERADMIN), validateAssignPengelolaToEkskul, ekskulController.assignPengelola);

module.exports = router;