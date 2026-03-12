const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role:     { type: String, enum: ['freelancer','client','admin'], default: 'freelancer' },
  title:    { type: String, default: '' },
  bio:      { type: String, default: '' },
  skills:   [{ type: String }],
  hourlyRate: { type: Number, default: 0 },
  walletAddress: { type: String, default: '' },
  rating:   { average: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
  isVerified: { type: Boolean, default: false },
  isBanned:   { type: Boolean, default: false },
  totalJobsCompleted: { type: Number, default: 0 },
  totalEarned: { type: Number, default: 0 },
  totalSpent:  { type: Number, default: 0 },
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
UserSchema.methods.matchPassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', UserSchema);
