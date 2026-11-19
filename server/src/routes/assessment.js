// src/routes/assessment.js
// Public and admin routes for the Hybrid Assessment & Consultation Funnel.

'use strict';

const { Router } = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  startAssessment,
  saveQuickAssessment,
  saveDetailedAssessment,
  getAssessmentStatus,
  deleteOwnAssessment,
  adminListAssessments,
  adminGetMetrics,
  adminGetAssessment,
  adminUpdateAssessment,
  adminDeleteAssessment,
} = require('../controllers/assessment.controller');

const router = Router();

// ── Lightweight inline rate limiter (no extra dependency) ─────────────────────
const ipHits = new Map(); // ip -> { count, resetAt }

function makeRateLimiter(max, windowMs, msg) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = ipHits.get(ip);
    if (!entry || now > entry.resetAt) {
      ipHits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count++;
    if (entry.count > max) {
      return res.status(429).json({ success: false, message: msg });
    }
    next();
  };
}

// Clean up old entries every 10 minutes to prevent memory leak
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of ipHits) {
    if (now > entry.resetAt) ipHits.delete(ip);
  }
}, 10 * 60 * 1000);

const submitLimiter = makeRateLimiter(
  10,
  15 * 60 * 1000,
  'طلبات كثيرة جداً. الرجاء الانتظار قليلاً قبل المحاولة مجدداً.'
);
const startLimiter = makeRateLimiter(
  20,
  60 * 60 * 1000,
  'تجاوزت الحد المسموح به. الرجاء المحاولة بعد ساعة.'
);

// ── Public routes (no auth required) ──────────────────────────────────────────
router.post('/start',         startLimiter,  startAssessment);
router.post('/quick',         submitLimiter, saveQuickAssessment);
router.post('/detailed',      submitLimiter, saveDetailedAssessment);
router.get('/status/:token',                 getAssessmentStatus);
router.delete('/:token',      submitLimiter, deleteOwnAssessment);

// ── Admin routes (ADMIN role required) ────────────────────────────────────────
router.get('/admin/metrics',  authenticate, requireRole('ADMIN'), adminGetMetrics);
router.get('/admin',          authenticate, requireRole('ADMIN'), adminListAssessments);
router.get('/admin/:id',      authenticate, requireRole('ADMIN'), adminGetAssessment);
router.patch('/admin/:id',    authenticate, requireRole('ADMIN'), adminUpdateAssessment);
router.delete('/admin/:id',   authenticate, requireRole('ADMIN'), adminDeleteAssessment);

module.exports = router;
