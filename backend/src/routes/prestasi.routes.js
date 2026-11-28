const express = require('express');
const prestasiController = require('../controllers/prestasi.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');
const {
  validateCreatePrestasi,
  validateUpdatePrestasi,
} = require('../validators/prestasi.validator');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);

router.get('/', prestasiController.index);
router.post('/', validateCreatePrestasi, prestasiController.store);
router.put('/:id', validateUpdatePrestasi, prestasiController.update);
router.delete('/:id', prestasiController.destroy);

module.exports = router;