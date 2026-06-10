const mongoose = require('mongoose');

const playRequestSchema = new mongoose.Schema(
  {
    game: { type: String, required: true },
    location: { type: String, required: true },
    time: { type: String, required: true },
    isRecurring: { type: Boolean, default: false },
    recurringFrequency: { type: String }, // e.g. "Weekly", "Every Sunday"
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'CommunityGroup' },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlayRequest', playRequestSchema);
