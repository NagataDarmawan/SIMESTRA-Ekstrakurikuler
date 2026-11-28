const express = require('express');
const kegiatanController = require('../controllers/kegiatan.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');
const {
  validateCreateKegiatan,
  validateUpdateKegiatan,
  validateStatusKegiatan,
} = require('../validators/kegiatan.validator');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);

router.get('/', kegiatanController.getAll);
router.get('/:id', kegiatanController.getById);
router.post('/', validateCreateKegiatan, kegiatanController.create);
router.put('/:id', validateUpdateKegiatan, kegiatanController.update);
router.patch('/:id/status', validateStatusKegiatan, kegiatanController.updateStatus);
router.delete('/:id', kegiatanController.remove);

module.exports = router;