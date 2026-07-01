const express = require('express');
const router  = express.Router();

const reportController = require('../controllers/reportController');
const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/daily',    protect, reportController.submitDailyReport);
router.get('/my',        protect, reportController.getMyReports);
router.get('/dashboard', protect, reportController.getDashboardStats);
router.get('/all',       protect, authorizeRoles('Admin','HR'), reportController.getAllReports);

module.exports = router;