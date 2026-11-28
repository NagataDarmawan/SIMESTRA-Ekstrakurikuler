const express = require('express');
const authController = require('../controllers/auth.controller');
const { validateLogin } = require('../validators/auth.validator');
const { isAuthenticated } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/login', validateLogin, authController.login);
router.post('/logout', isAuthenticated, authController.logout);
router.get('/me', isAuthenticated, authController.me);

module.exports = router;