const express = require('express');
const router  = express.Router();
const { exportAttendancePDF, exportAttendanceExcel, exportMyReportPDF } = require('../controllers/exportController');
const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/attendance/pdf',   protect, authorizeRoles('Admin','HR'), exportAttendancePDF);
router.get('/attendance/excel', protect, authorizeRoles('Admin','HR'), exportAttendanceExcel);
router.get('/report/pdf',       protect, exportMyReportPDF);

module.exports = router;