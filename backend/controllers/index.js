const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const Job  = require('../models/Job');
const { Contract, Transaction, Rating, Notification } = require('../models/Contract');

const sendToken = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
  res.status(statusCode).json({
    success: true, token,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role, isVerified: user.isVerified, avatar: user.avatar || '' }
  });
};

// ── AUTH ──────────────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (role === 'admin') return res.status(400).json({ success: false, message: 'Cannot register as admin.' });
    const user = await User.create({ name, email, password, role: role || 'freelancer' });
    sendToken(user, 201, res);
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    if (user.isBanned) return res.status(403).json({ success: false, message: 'Account suspended.' });
    sendToken(user, 200, res);
  } catch (err) { next(err); }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const fields = ['name','title','bio','skills','hourlyRate','walletAddress','location','github','linkedin'];
    const updates = {};
    fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

// ── JOBS ──────────────────────────────────────────────────────────
exports.getJobs = async (req, res, next) => {
  try {
    const { skill, level, search, sort } = req.query;
    const q = { status: 'open' };
    if (skill)  q.skills = { $in: [skill] };
    if (level)  q.experienceLevel = level;
    if (search) q.$or = [{ title: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    let sortBy = { createdAt: -1 };
    if (sort === 'budget_high') sortBy = { budget: -1 };
    if (sort === 'budget_low')  sortBy = { budget: 1 };
    const jobs = await Job.find(q).populate('client','name').sort(sortBy).limit(50);
    res.json({ success: true, count: jobs.length, data: jobs });
  } catch (err) { next(err); }
};

exports.getJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('client','name email')
      .populate('assignedFreelancer','name rating skills')
      .populate('proposals.freelancer','name rating skills');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    res.json({ success: true, data: job });
  } catch (err) { next(err); }
};

exports.createJob = async (req, res, next) => {
  try {
    const job = await Job.create({ ...req.body, client: req.user.id });
    res.status(201).json({ success: true, data: job });
  } catch (err) { next(err); }
};

exports.getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ client: req.user.id }).populate('assignedFreelancer','name rating').sort({ createdAt: -1 });
    res.json({ success: true, data: jobs });
  } catch (err) { next(err); }
};

exports.getAssignedJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ assignedFreelancer: req.user.id }).populate('client','name').sort({ createdAt: -1 });
    res.json({ success: true, data: jobs });
  } catch (err) { next(err); }
};

exports.submitProposal = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    if (job.status !== 'open') return res.status(400).json({ success: false, message: 'Job not accepting proposals.' });
    const already = job.proposals.find(p => p.freelancer.toString() === req.user.id);
    if (already) return res.status(400).json({ success: false, message: 'Already applied to this job.' });
    const { coverLetter, bidAmount, deliveryDays } = req.body;
    job.proposals.push({ freelancer: req.user.id, coverLetter, bidAmount, deliveryDays });
    await job.save();
    await Notification.create({ user: job.client, type: 'proposal_received', title: 'New Proposal', message: `${req.user.name} sent a proposal for "${job.title}"`, relatedJob: job._id });
    res.status(201).json({ success: true, message: 'Proposal submitted!' });
  } catch (err) { next(err); }
};

exports.acceptProposal = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || job.client.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });
    const proposal = job.proposals.id(req.params.proposalId);
    if (!proposal) return res.status(404).json({ success: false, message: 'Proposal not found.' });
    job.proposals.forEach(p => { p.status = p._id.toString() === req.params.proposalId ? 'accepted' : 'rejected'; });
    job.assignedFreelancer = proposal.freelancer;
    job.status = 'in_progress';
    await job.save();
    await Notification.create({ user: proposal.freelancer, type: 'proposal_accepted', title: 'Proposal Accepted! 🎉', message: `Your proposal for "${job.title}" was accepted!`, relatedJob: job._id });
    res.json({ success: true, message: 'Proposal accepted!' });
  } catch (err) { next(err); }
};

exports.submitWork = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || job.assignedFreelancer.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });
    job.status = 'submitted';
    job.submissionNote = req.body.note || '';
    job.submittedAt = Date.now();
    await job.save();
    await Notification.create({ user: job.client, type: 'work_submitted', title: 'Work Submitted', message: `Freelancer submitted work for "${job.title}". Review to release payment.`, relatedJob: job._id });
    res.json({ success: true, message: 'Work submitted!' });
  } catch (err) { next(err); }
};

// ── CONTRACTS ─────────────────────────────────────────────────────
exports.createContract = async (req, res, next) => {
  try {
    const { jobId, freelancerId, agreedAmount, deadline } = req.body;
    const platformFee = agreedAmount * 0.05;
    const contract = await Contract.create({
      job: jobId, client: req.user.id, freelancer: freelancerId,
      agreedAmount, platformFee, freelancerPayout: agreedAmount - platformFee, deadline,
    });
    await Notification.create({ user: freelancerId, type: 'contract_started', title: 'Contract Started!', message: `New contract with ${agreedAmount} ETH secured in escrow.`, relatedContract: contract._id });
    res.status(201).json({ success: true, data: contract });
  } catch (err) { next(err); }
};

exports.getMyContracts = async (req, res, next) => {
  try {
    const q = req.user.role === 'client' ? { client: req.user.id } : { freelancer: req.user.id };
    const contracts = await Contract.find(q)
      .populate('job','title skills').populate('client','name').populate('freelancer','name rating')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: contracts });
  } catch (err) { next(err); }
};

exports.recordEscrow = async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract || contract.client.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });
    contract.escrowTxHash = req.body.txHash || 'blockchain_pending';
    contract.status = 'active';
    await contract.save();
    await Transaction.create({ contract: contract._id, fromUser: req.user.id, toUser: contract.freelancer, type: 'escrow_deposit', amount: contract.agreedAmount, txHash: contract.escrowTxHash, status: 'confirmed' });
    res.json({ success: true, data: contract });
  } catch (err) { next(err); }
};

exports.approveRelease = async (req, res, next) => {
  try {
    const { txHash, rating, review } = req.body;
    const contract = await Contract.findById(req.params.id);
    if (!contract || contract.client.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized.' });
    contract.releaseTxHash = txHash || 'released';
    contract.status = 'completed';
    contract.completedAt = Date.now();
    contract.rating = rating;
    contract.review = review;
    await contract.save();
    await Transaction.create({ contract: contract._id, fromUser: req.user.id, toUser: contract.freelancer, type: 'payout', amount: contract.freelancerPayout, txHash: txHash || 'payout_tx', status: 'confirmed' });
    if (rating) {
      await Rating.create({ contract: contract._id, fromUser: req.user.id, toUser: contract.freelancer, overall: rating, review });
      const ratings = await Rating.find({ toUser: contract.freelancer });
      const avg = ratings.reduce((s, r) => s + r.overall, 0) / ratings.length;
      await User.findByIdAndUpdate(contract.freelancer, { 'rating.average': Math.round(avg*10)/10, 'rating.count': ratings.length, $inc: { totalJobsCompleted: 1, totalEarned: contract.freelancerPayout } });
    }
    await User.findByIdAndUpdate(req.user.id, { $inc: { totalSpent: contract.agreedAmount } });
    await Notification.create({ user: contract.freelancer, type: 'payment_released', title: '💰 Payment Released!', message: `${contract.freelancerPayout} ETH sent to your wallet!`, relatedContract: contract._id });
    res.json({ success: true, message: 'Payment released!', data: contract });
  } catch (err) { next(err); }
};

exports.openDispute = async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found.' });
    const isParty = [contract.client.toString(), contract.freelancer.toString()].includes(req.user.id);
    if (!isParty) return res.status(403).json({ success: false, message: 'Not authorized.' });
    contract.status = 'disputed';
    contract.disputeReason = req.body.reason;
    contract.disputeOpenedAt = Date.now();
    await contract.save();
    res.json({ success: true, message: 'Dispute opened. Admin will review within 24 hours.' });
  } catch (err) { next(err); }
};

exports.resolveDispute = async (req, res, next) => {
  try {
    const { resolution, adminNote } = req.body;
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found.' });
    contract.adminResolution = resolution;
    contract.adminNote = adminNote;
    contract.status = resolution === 'refund_to_client' ? 'refunded' : 'completed';
    await contract.save();
    const msg = resolution === 'release_to_freelancer' ? 'Payment released to freelancer.' : resolution === 'refund_to_client' ? 'Payment refunded to client.' : 'Payment split 50/50.';
    for (const uid of [contract.client, contract.freelancer]) {
      await Notification.create({ user: uid, type: 'dispute_resolved', title: '⚖️ Dispute Resolved', message: msg, relatedContract: contract._id });
    }
    res.json({ success: true, message: 'Dispute resolved.' });
  } catch (err) { next(err); }
};

// ── USERS ─────────────────────────────────────────────────────────
exports.getFreelancers = async (req, res, next) => {
  try {
    const { skill, search, sort } = req.query;
    const q = { role: 'freelancer', isVerified: true, isBanned: false };
    if (skill)  q.skills = { $in: [skill] };
    if (search) q.$or = [{ name: { $regex: search, $options: 'i' } }, { title: { $regex: search, $options: 'i' } }];
    let sortBy = { 'rating.average': -1 };
    if (sort === 'most_jobs') sortBy = { totalJobsCompleted: -1 };
    if (sort === 'lowest_rate') sortBy = { hourlyRate: 1 };
    const freelancers = await User.find(q).select('name title bio skills hourlyRate rating totalJobsCompleted walletAddress').sort(sortBy).limit(50);
    res.json({ success: true, data: freelancers });
  } catch (err) { next(err); }
};

exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -email');
    if (!user || user.isBanned) return res.status(404).json({ success: false, message: 'User not found.' });
    const reviews = await Rating.find({ toUser: user._id }).populate('fromUser','name').sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, data: { user, reviews } });
  } catch (err) { next(err); }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, data: notifications });
  } catch (err) { next(err); }
};

exports.markRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'Marked as read.' });
  } catch (err) { next(err); }
};

// ── ADMIN ─────────────────────────────────────────────────────────
exports.getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalFreelancers, totalClients, pendingApprovals, totalJobs, activeContracts, completedContracts, openDisputes] = await Promise.all([
      User.countDocuments({ isBanned: false }),
      User.countDocuments({ role: 'freelancer', isBanned: false }),
      User.countDocuments({ role: 'client', isBanned: false }),
      User.countDocuments({ role: 'freelancer', isVerified: false, isBanned: false }),
      Job.countDocuments(),
      Contract.countDocuments({ status: 'active' }),
      Contract.countDocuments({ status: 'completed' }),
      Contract.countDocuments({ status: 'disputed' }),
    ]);
    const escrowAgg = await Contract.aggregate([{ $match: { status: { $in: ['active','submitted'] } } }, { $group: { _id: null, total: { $sum: '$agreedAmount' } } }]);
    const feeAgg   = await Contract.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$platformFee' } } }]);
    res.json({ success: true, data: { totalUsers, totalFreelancers, totalClients, pendingApprovals, totalJobs, activeContracts, completedContracts, openDisputes, totalEscrow: escrowAgg[0]?.total || 0, totalFees: feeAgg[0]?.total || 0 } });
  } catch (err) { next(err); }
};

exports.getPendingFreelancers = async (req, res, next) => {
  try {
    const freelancers = await User.find({ role: 'freelancer', isVerified: false, isBanned: false }).select('name email skills bio createdAt').sort({ createdAt: 1 });
    res.json({ success: true, data: freelancers });
  } catch (err) { next(err); }
};

exports.approveFreelancer = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    await Notification.create({ user: user._id, type: 'account_approved', title: '🎉 Account Approved!', message: 'Your account has been approved. You can now browse jobs!' });
    res.json({ success: true, message: `${user.name} approved.` });
  } catch (err) { next(err); }
};

exports.rejectUser = async (req, res, next) => {
  try {
    const { action } = req.body;
    const update = action === 'suspend' ? { isBanned: true } : { isVerified: false };
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: `User ${action}ed.` });
  } catch (err) { next(err); }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const q = role ? { role } : {};
    const users = await User.find(q).select('-password').sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, data: users });
  } catch (err) { next(err); }
};

exports.getDisputes = async (req, res, next) => {
  try {
    const disputes = await Contract.find({ status: 'disputed' }).populate('job','title').populate('client','name email').populate('freelancer','name email').sort({ disputeOpenedAt: 1 });
    res.json({ success: true, data: disputes });
  } catch (err) { next(err); }
};

exports.getTransactions = async (req, res, next) => {
  try {
    const txs = await Transaction.find().populate('fromUser','name role').populate('toUser','name role').sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: txs });
  } catch (err) { next(err); }
};

exports.getAllContracts = async (req, res, next) => {
  try {
    const { status } = req.query;
    const q = status ? { status } : {};
    const contracts = await Contract.find(q).populate('job','title').populate('client','name email').populate('freelancer','name email rating').sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: contracts });
  } catch (err) { next(err); }
};
