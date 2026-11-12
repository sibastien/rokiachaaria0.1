// src/routes/seo.js
// Centralized Professional SEO Management Routes
// Public (sitemap, IndexNow verification) + Admin CRUD & Analytics

const { Router } = require('express');
const { authenticate, requireRole } = require('../middleware/auth');

const {
  // Public
  getSitemap,
  getIndexNowKey,

  // Dashboard Overview
  getDashboardStats,

  // Page & Metadata Manager
  listPageMeta,
  getPageMeta,
  savePageMeta,

  // URL & Slug Management
  listUrlsAndSlugs,
  changeArticleSlug,
  listRedirects,
  createRedirect,
  testRedirectPath,
  toggleRedirect,
  deleteRedirect,

  // Sitemap Management
  getSitemapStatus,
  regenerateSitemap,

  // Robots Management
  getRobots,
  saveRobots,
  validateRobots,

  // Indexing Management
  submitIndexNow,
  getIndexingHistory,

  // Audit Management
  runAnalysis,
  getAnalysis,

  // Schema Builder
  generateSchemaTemplate,
} = require('../controllers/seo.controller');

const router = Router();

// ── Public ────────────────────────────────────────────────────────────────────
router.get('/sitemap.xml',      getSitemap);
router.get('/indexnow-key.txt', getIndexNowKey);

// ── Admin: Dashboard Overview ─────────────────────────────────────────────────
router.get('/dashboard', authenticate, requireRole('ADMIN'), getDashboardStats);

// ── Admin: Page & Metadata Manager ────────────────────────────────────────────
router.get('/pages',          authenticate, requireRole('ADMIN'), listPageMeta);
router.get('/pages/:pageKey', authenticate, requireRole('ADMIN'), getPageMeta);
router.put('/pages/:pageKey', authenticate, requireRole('ADMIN'), savePageMeta);

// ── Admin: URL & Slug Management ──────────────────────────────────────────────
router.get('/urls',              authenticate, requireRole('ADMIN'), listUrlsAndSlugs);
router.post('/urls/change-slug', authenticate, requireRole('ADMIN'), changeArticleSlug);
router.post('/articles/slug',    authenticate, requireRole('ADMIN'), changeArticleSlug);

// ── Admin: Redirects Management ───────────────────────────────────────────────
router.get('/redirects',         authenticate, requireRole('ADMIN'), listRedirects);
router.post('/redirects',        authenticate, requireRole('ADMIN'), createRedirect);
router.get('/redirects/test',    authenticate, requireRole('ADMIN'), testRedirectPath);
router.post('/redirects/test',   authenticate, requireRole('ADMIN'), testRedirectPath);
router.patch('/redirects/:id',   authenticate, requireRole('ADMIN'), toggleRedirect);
router.delete('/redirects/:id',  authenticate, requireRole('ADMIN'), deleteRedirect);

// ── Admin: Sitemap Management ─────────────────────────────────────────────────
router.get('/sitemap/status',       authenticate, requireRole('ADMIN'), getSitemapStatus);
router.post('/sitemap/regenerate',  authenticate, requireRole('ADMIN'), regenerateSitemap);

// ── Admin: Robots.txt Management ──────────────────────────────────────────────
router.get('/robots',           authenticate, requireRole('ADMIN'), getRobots);
router.put('/robots',           authenticate, requireRole('ADMIN'), saveRobots);
router.post('/robots/validate', authenticate, requireRole('ADMIN'), validateRobots);

// ── Admin: Indexing & IndexNow ────────────────────────────────────────────────
router.post('/indexnow',         authenticate, requireRole('ADMIN'), submitIndexNow);
router.get('/indexing/history',  authenticate, requireRole('ADMIN'), getIndexingHistory);

// ── Admin: Advanced SEO Audit ─────────────────────────────────────────────────
router.post('/analyze',  authenticate, requireRole('ADMIN'), runAnalysis);
router.get('/analysis',  authenticate, requireRole('ADMIN'), getAnalysis);

// ── Admin: Structured Data Builder ────────────────────────────────────────────
router.post('/schema/generate', authenticate, requireRole('ADMIN'), generateSchemaTemplate);

module.exports = router;
