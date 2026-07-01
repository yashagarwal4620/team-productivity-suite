const express = require('express');
const router  = express.Router();

const attendanceController = require('../controllers/attendanceController');
const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/checkin',  protect, attendanceController.checkIn);
router.put('/checkout',  protect, attendanceController.checkOut);
router.post('/breakin',  protect, attendanceController.breakIn);
router.put('/breakout',  protect, attendanceController.breakOut);
router.get('/today',     protect, attendanceController.getTodayAttendance);
router.get('/monthly',   protect, attendanceController.getMonthlyAttendance);
router.get('/all',       protect, authorizeRoles('Admin','HR'), attendanceController.getAllAttendance);

module.exports = router;