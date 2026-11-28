const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');

const router = express.Router();

router.get('/', isAuthenticated, attachAssignedEkskul, dashboardController.getDashboard);

module.exports = router;