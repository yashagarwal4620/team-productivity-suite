const Attendance = require('../models/Attendance');
const BreakLog   = require('../models/BreakLog');

const todayDate = () => new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"

// @desc   Check In
// @route  POST /api/attendance/checkin
// @access Private
const checkIn = async (req, res) => {
  const date = todayDate();

  const existing = await Attendance.findOne({ user: req.user._id, date });
  if (existing) {
    return res.status(400).json({ message: 'Already checked in today' });
  }

  const checkInTime = new Date();

  // Detect late check-in (after 09:30)
  const [lateHour, lateMin] = [9, 30];
  const isLate = checkInTime.getHours() > lateHour ||
    (checkInTime.getHours() === lateHour && checkInTime.getMinutes() > lateMin);

  const attendance = await Attendance.create({
    user:   req.user._id,
    date,
    checkIn: checkInTime,
    status: isLate ? 'Late' : 'Present',
    isLate,
  });

  res.status(201).json(attendance);
};

// @desc   Check Out
// @route  PUT /api/attendance/checkout
// @access Private
const checkOut = async (req, res) => {
  const date = todayDate();

  const attendance = await Attendance.findOne({ user: req.user._id, date });
  if (!attendance) return res.status(404).json({ message: 'No check-in found for today' });
  if (attendance.checkOut) return res.status(400).json({ message: 'Already checked out today' });

  const checkOutTime = new Date();
  attendance.checkOut = checkOutTime;

  // Calculate working hours in minutes minus break time
  const totalMinutes = Math.floor((checkOutTime - attendance.checkIn) / 60000);
  attendance.workingHours = totalMinutes - attendance.breakMinutes;

  // Mark half-day if less than 4 hours
  if (attendance.workingHours < 240) {
    attendance.status = 'Half-Day';
  }

  await attendance.save();
  res.json(attendance);
};

// @desc   Break In
// @route  POST /api/attendance/breakin
// @access Private
const breakIn = async (req, res) => {
  const date = todayDate();
  const attendance = await Attendance.findOne({ user: req.user._id, date });
  if (!attendance) return res.status(404).json({ message: 'Check in first' });

  // Check if there's an open break
  const openBreak = await BreakLog.findOne({
    user: req.user._id,
    attendance: attendance._id,
    breakOut: null,
  });
  if (openBreak) return res.status(400).json({ message: 'Already on break' });

  const breakLog = await BreakLog.create({
    user:       req.user._id,
    attendance: attendance._id,
    breakIn:    new Date(),
  });

  res.status(201).json(breakLog);
};

// @desc   Break Out
// @route  PUT /api/attendance/breakout
// @access Private
const breakOut = async (req, res) => {
  const date = todayDate();
  const attendance = await Attendance.findOne({ user: req.user._id, date });
  if (!attendance) return res.status(404).json({ message: 'No attendance found' });

  const openBreak = await BreakLog.findOne({
    user:       req.user._id,
    attendance: attendance._id,
    breakOut:   null,
  });
  if (!openBreak) return res.status(400).json({ message: 'No active break found' });

  const breakOutTime = new Date();
  openBreak.breakOut      = breakOutTime;
  openBreak.breakDuration = Math.floor((breakOutTime - openBreak.breakIn) / 60000);
  await openBreak.save();

  // Update total break time on attendance
  attendance.breakMinutes += openBreak.breakDuration;
  await attendance.save();

  res.json(openBreak);
};

// @desc   Get today's attendance for logged in user
// @route  GET /api/attendance/today
// @access Private
const getTodayAttendance = async (req, res) => {
  const date       = todayDate();
  const attendance = await Attendance.findOne({ user: req.user._id, date });
  const breakLogs  = attendance
    ? await BreakLog.find({ attendance: attendance._id })
    : [];

  res.json({ attendance, breakLogs });
};

// @desc   Get monthly attendance for logged in user
// @route  GET /api/attendance/monthly?month=2024-06
// @access Private
const getMonthlyAttendance = async (req, res) => {
  const month = req.query.month || todayDate().slice(0, 7);
  const records = await Attendance.find({
    user: req.user._id,
    date: { $regex: `^${month}` },
  }).sort({ date: 1 });

  // Summary counts
  const summary = {
    present:  records.filter(r => r.status === 'Present').length,
    late:     records.filter(r => r.status === 'Late').length,
    halfDay:  records.filter(r => r.status === 'Half-Day').length,
    absent:   records.filter(r => r.status === 'Absent').length,
    totalWorkingHours: records.reduce((acc, r) => acc + r.workingHours, 0),
  };

  res.json({ records, summary });
};

// @desc   Get all employees attendance (Admin/HR)
// @route  GET /api/attendance/all?date=2024-06-01
// @access Admin, HR
const getAllAttendance = async (req, res) => {
  const date    = req.query.date || todayDate();
  const records = await Attendance.find({ date })
    .populate('user', 'name email department role')
    .sort({ checkIn: 1 });
  res.json(records);
};

module.exports = { checkIn, checkOut, breakIn, breakOut, getTodayAttendance, getMonthlyAttendance, getAllAttendance };