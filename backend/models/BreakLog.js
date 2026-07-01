const mongoose = require('mongoose');

const breakLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  attendance: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Attendance',
    required: true,
  },
  breakIn:       { type: Date, default: null },
  breakOut:      { type: Date, default: null },
  breakDuration: { type: Number, default: 0 }, // in minutes
}, { timestamps: true });

module.exports = mongoose.model('BreakLog', breakLogSchema);