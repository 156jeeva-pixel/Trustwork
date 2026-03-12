const mongoose = require('mongoose');

const ContractSchema = new mongoose.Schema({
  job:        { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  client:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  agreedAmount:     { type: Number, required: true },
  platformFee:      { type: Number, default: 0 },
  freelancerPayout: { type: Number, default: 0 },
  deadline: { type: Date, required: true },
  status: { type: String, enum: ['active','submitted','completed','disputed','refunded','cancelled'], default: 'active' },
  escrowTxHash:    { type: String, default: '' },
  releaseTxHash:   { type: String, default: '' },
  submissionNote:  { type: String, default: '' },
  submittedAt:     { type: Date },
  completedAt:     { type: Date },
  rating:          { type: Number, min: 1, max: 5 },
  review:          { type: String, default: '' },
  disputeReason:   { type: String, default: '' },
  disputeOpenedAt: { type: Date },
  adminResolution: { type: String, enum: ['','release_to_freelancer','refund_to_client','split'], default: '' },
  adminNote:       { type: String, default: '' },
}, { timestamps: true });

const TransactionSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract' },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  toUser:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type:     { type: String, enum: ['escrow_deposit','payout','refund','platform_fee'], required: true },
  amount:   { type: Number, required: true },
  txHash:   { type: String, default: '' },
  status:   { type: String, enum: ['pending','confirmed','failed'], default: 'confirmed' },
}, { timestamps: true });

const RatingSchema = new mongoose.Schema({
  contract:  { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true },
  fromUser:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  overall:   { type: Number, required: true, min: 1, max: 5 },
  review:    { type: String, default: '' },
  onChain:   { type: Boolean, default: false },
}, { timestamps: true });

const NotificationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:    { type: String, required: true },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  isRead:  { type: Boolean, default: false },
  relatedJob:      { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  relatedContract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract' },
}, { timestamps: true });

module.exports = {
  Contract:     mongoose.model('Contract',     ContractSchema),
  Transaction:  mongoose.model('Transaction',  TransactionSchema),
  Rating:       mongoose.model('Rating',       RatingSchema),
  Notification: mongoose.model('Notification', NotificationSchema),
};
