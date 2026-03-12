const express = require('express');
const C = require('../controllers/index');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ── AUTH ──────────────────────────────────────────────────────────
router.post('/auth/register',       C.register);
router.post('/auth/login',          C.login);
router.get( '/auth/me',             protect, C.getMe);
router.put( '/auth/updateprofile',  protect, C.updateProfile);

// ── JOBS ──────────────────────────────────────────────────────────
router.get( '/jobs',                C.getJobs);
router.get( '/jobs/my',             protect, authorize('client'),     C.getMyJobs);
router.get( '/jobs/assigned',       protect, authorize('freelancer'), C.getAssignedJobs);
router.get( '/jobs/:id',            C.getJob);
router.post('/jobs',                protect, authorize('client'),     C.createJob);
router.post('/jobs/:id/proposals',  protect, authorize('freelancer'), C.submitProposal);
router.put( '/jobs/:id/proposals/:proposalId/accept', protect, authorize('client'), C.acceptProposal);
router.put( '/jobs/:id/submit',     protect, authorize('freelancer'), C.submitWork);

// ── CONTRACTS ─────────────────────────────────────────────────────
router.get( '/contracts/my',        protect, C.getMyContracts);
router.get( '/contracts',           protect, authorize('admin'), C.getAllContracts);
router.post('/contracts',           protect, authorize('client'),     C.createContract);
router.put( '/contracts/:id/escrow',  protect, authorize('client'),   C.recordEscrow);
router.put( '/contracts/:id/approve', protect, authorize('client'),   C.approveRelease);
router.put( '/contracts/:id/dispute', protect,                        C.openDispute);
router.put( '/contracts/:id/resolve', protect, authorize('admin'),    C.resolveDispute);

// ── USERS ─────────────────────────────────────────────────────────
router.get('/users/freelancers',           C.getFreelancers);
router.get('/users/notifications',         protect, C.getNotifications);
router.put('/users/notifications/read',    protect, C.markRead);
router.get('/users/:id',                   C.getUserProfile);

// ── ADMIN ─────────────────────────────────────────────────────────
router.get('/admin/stats',                 protect, authorize('admin'), C.getStats);
router.get('/admin/pending-freelancers',   protect, authorize('admin'), C.getPendingFreelancers);
router.put('/admin/users/:id/approve',     protect, authorize('admin'), C.approveFreelancer);
router.put('/admin/users/:id/reject',      protect, authorize('admin'), C.rejectUser);
router.get('/admin/users',                 protect, authorize('admin'), C.getAllUsers);
router.get('/admin/disputes',              protect, authorize('admin'), C.getDisputes);
router.get('/admin/transactions',          protect, authorize('admin'), C.getTransactions);

module.exports = router;
