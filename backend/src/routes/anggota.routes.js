const express = require('express');
const anggotaController = require('../controllers/anggota.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');
const {
  validateUpdateAnggota,
  validateStatusAnggota,
} = require('../validators/anggota.validator');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);

router.get('/', anggotaController.getAll);
router.get('/:id', anggotaController.getById);
router.put('/:id', validateUpdateAnggota, anggotaController.update);
router.patch('/:id/status', validateStatusAnggota, anggotaController.updateStatus);

module.exports = router;