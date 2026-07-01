const mongoose = require('mongoose');

const dailyReportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: String, // "YYYY-MM-DD"
    required: true,
  },
  workSummary:       { type: String, default: '' },
  tasksCompleted:    { type: Number, default: 0 },
  hoursWorked:       { type: Number, default: 0 },
  productivityScore: { type: Number, default: 0 }, // 0–100
  mood: {
    type: String,
    enum: ['Great', 'Good', 'Okay', 'Bad'],
    default: 'Good',
  },
}, { timestamps: true });

// One report per user per day
dailyReportSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyReport', dailyReportSchema);