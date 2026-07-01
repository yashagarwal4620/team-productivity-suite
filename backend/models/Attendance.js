const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: String, // stored as "YYYY-MM-DD" for easy querying
    required: true,
  },
  checkIn:      { type: Date, default: null },
  checkOut:     { type: Date, default: null },
  workingHours: { type: Number, default: 0 },  // in minutes
  breakMinutes: { type: Number, default: 0 },  // total break time
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Late', 'Half-Day', 'Leave'],
    default: 'Present',
  },
  isLate:       { type: Boolean, default: false },
  lateThreshold: { type: String, default: '09:30' }, // HH:MM
}, { timestamps: true });

// One attendance record per user per day
attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);