const mongoose = require('mongoose');

const ProposalSchema = new mongoose.Schema({
  freelancer:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverLetter:  { type: String, required: true },
  bidAmount:    { type: Number, required: true },
  deliveryDays: { type: Number, required: true },
  status: { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
}, { timestamps: true });

const JobSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, required: true },
  client:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  budget:      { type: Number, required: true },
  deadline:    { type: Date, required: true },
  skills:      [{ type: String }],
  experienceLevel: { type: String, enum: ['beginner','intermediate','expert'], default: 'intermediate' },
  status: { type: String, enum: ['open','in_progress','submitted','completed','disputed','cancelled'], default: 'open' },
  proposals: [ProposalSchema],
  assignedFreelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  escrowTxHash:   { type: String, default: '' },
  releaseTxHash:  { type: String, default: '' },
  escrowFunded:   { type: Boolean, default: false },
  submissionNote: { type: String, default: '' },
  submittedAt:    { type: Date },
  completedAt:    { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Job', JobSchema);
