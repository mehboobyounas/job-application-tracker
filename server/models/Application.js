const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
    },
    jobLink: {
      type: String,
      trim: true,
    },
    dateApplied: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    contact: {
      name: { type: String, trim: true },
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
    },
    notes: {
      type: String,
      maxlength: 2000,
    },
    reminders: [
      {
        title: { type: String, required: true },
        date: { type: Date, required: true },
        type: {
          type: String,
          enum: ['interview', 'deadline', 'follow-up', 'other'],
          default: 'other',
        },
        isCompleted: { type: Boolean, default: false },
      },
    ],
    documents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
      },
    ],
  },
  { timestamps: true }
);

applicationSchema.index({ company: 'text', position: 'text', notes: 'text' });

applicationSchema.index({ user: 1, company: 1, position: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
