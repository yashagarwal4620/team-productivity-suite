const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  roleName: {
    type: String,
    required: true,
    unique: true,
    enum: ['Admin', 'HR', 'TeamLead', 'Employee'],
  },
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);