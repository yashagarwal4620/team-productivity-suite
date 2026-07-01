const DailyReport = require('../models/DailyReport');
const Task        = require('../models/Task');
const Attendance  = require('../models/Attendance');

// Calculate productivity score (0–100)
const calcProductivityScore = (tasksCompleted, hoursWorked, totalTasks) => {
  if (totalTasks === 0) return 0;
  const completionRate = (tasksCompleted / totalTasks) * 60; // 60% weight
  const hoursScore     = Math.min((hoursWorked / 8) * 40, 40); // 40% weight, max 8hrs
  return Math.round(completionRate + hoursScore);
};

// @desc   Submit daily report
// @route  POST /api/reports/daily
// @access Private
const submitDailyReport = async (req, res) => {
  const { workSummary, tasksCompleted, hoursWorked, mood } = req.body;
  const date = new Date().toISOString().split('T')[0];

  // Count total tasks assigned today for score calculation
  const totalTasks = await Task.countDocuments({ assignedTo: req.user._id });

  const score = calcProductivityScore(tasksCompleted, hoursWorked, totalTasks);

  const report = await DailyReport.findOneAndUpdate(
    { user: req.user._id, date },
    { workSummary, tasksCompleted, hoursWorked, productivityScore: score, mood },
    { upsert: true, new: true }
  );

  res.status(201).json(report);
};

// @desc   Get my reports
// @route  GET /api/reports/my?month=2024-06
// @access Private
const getMyReports = async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const reports = await DailyReport.find({
    user: req.user._id,
    date: { $regex: `^${month}` },
  }).sort({ date: -1 });

  // Weekly analytics
  const avgScore = reports.length
    ? Math.round(reports.reduce((a, r) => a + r.productivityScore, 0) / reports.length)
    : 0;

  res.json({ reports, avgScore });
};

// @desc   Get all reports (Admin/HR)
// @route  GET /api/reports/all?month=2024-06
// @access Admin, HR
const getAllReports = async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const reports = await DailyReport.find({ date: { $regex: `^${month}` } })
    .populate('user', 'name email department')
    .sort({ date: -1 });
  res.json(reports);
};

// @desc   Get dashboard stats
// @route  GET /api/reports/dashboard
// @access Private
const getDashboardStats = async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const month = today.slice(0, 7);

  const [myTasks, completedTasks, todayAttendance, monthlyReports] = await Promise.all([
    Task.countDocuments({ assignedTo: req.user._id }),
    Task.countDocuments({ assignedTo: req.user._id, status: 'Completed' }),
    Attendance.findOne({ user: req.user._id, date: today }),
    DailyReport.find({ user: req.user._id, date: { $regex: `^${month}` } }),
  ]);

  const avgProductivity = monthlyReports.length
    ? Math.round(monthlyReports.reduce((a, r) => a + r.productivityScore, 0) / monthlyReports.length)
    : 0;

  res.json({
    totalTasks:       myTasks,
    completedTasks,
    pendingTasks:     myTasks - completedTasks,
    completionRate:   myTasks ? Math.round((completedTasks / myTasks) * 100) : 0,
    todayCheckedIn:   !!todayAttendance?.checkIn,
    todayCheckedOut:  !!todayAttendance?.checkOut,
    avgProductivity,
    workingHoursToday: todayAttendance?.workingHours || 0,
  });
};

module.exports = { submitDailyReport, getMyReports, getAllReports, getDashboardStats };