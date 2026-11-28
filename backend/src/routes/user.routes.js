const express = require('express');
const userController = require('../controllers/user.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');
const ROLES = require('../constants/roles');
const {
  validateCreatePengelola,
  validateUpdatePengelola,
  validateResetPassword,
  validateStatusPengelola,
  validatePenugasanPengelola,
} = require('../validators/user.validator');

const router = express.Router();

// Seluruh route di modul ini hanya dapat diakses SUPERADMIN
router.use(isAuthenticated, requireRole(ROLES.SUPERADMIN));

router.get('/pengelola', userController.getAll);
router.post('/pengelola', validateCreatePengelola, userController.create);
router.put('/pengelola/:id', validateUpdatePengelola, userController.update);
router.patch('/pengelola/:id/reset-password', validateResetPassword, userController.resetPassword);
router.patch('/pengelola/:id/status', validateStatusPengelola, userController.updateStatus);
router.put('/pengelola/:id/penugasan', validatePenugasanPengelola, userController.updatePenugasan);

module.exports = router;