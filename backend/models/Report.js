const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporterName: { type: String, required: true },
    reportedUserEmail: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Resolved'], default: 'Pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
