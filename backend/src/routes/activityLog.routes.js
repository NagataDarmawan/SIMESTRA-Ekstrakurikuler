// src/routes/activityLog.routes.js
const express = require('express');
const activityLogController = require('../controllers/activityLog.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');

const router = express.Router();

router.use(isAuthenticated, attachAssignedEkskul);
router.get('/', activityLogController.getAll);

module.exports = router;