// src/controllers/assessment.controller.js
// Hybrid Assessment & Consultation Funnel backend.
// Fully dual-mode: PostgreSQL when available, JSON file fallback when offline.

'use strict';

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const prisma = require('../config/prisma');

// ── JSON fallback store ────────────────────────────────────────────────────────
const STORE_PATH = path.resolve(__dirname, '../../../content/assessments.json');

function readStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    }
  } catch (_) {}
  return { assessments: [] };
}

function writeStore(data) {
  try {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('[Assessment] JSON store write error:', e.message);
  }
}

function generateId() {
  return crypto.randomBytes(10).toString('hex');
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function sanitizeAnswers(raw) {
  if (!raw || typeof raw !== 'object') return null;
  // Only allow known question keys — never log free text
  const allowed = ['q1', 'q2', 'q3', 'q4', 'q5'];
  const clean = {};
  for (const k of allowed) {
    if (raw[k] !== undefined) clean[k] = String(raw[k]).slice(0, 200);
  }
  return clean;
}

function deriveRecommendation(answers) {
  if (!answers) return 'information';
  // Q5 drives the primary recommendation (explicit user preference)
  const q5 = answers.q5 || '';
  if (q5.includes('رقية') || q5.includes('جلسة')) return 'ruqyah';
  if (q5.includes('استشارة') || q5.includes('توجيه') || q5.includes('توجه')) return 'consultation';
  if (q5.includes('برنامج') || q5.includes('متابعة')) return 'program';
  return 'information';
}

// ── PUBLIC ENDPOINTS ───────────────────────────────────────────────────────────

/**
 * POST /api/assessment/start
 * Creates a new anonymous assessment session.
 * Returns { sessionToken }
 */
async function startAssessment(req, res) {
  const sessionToken = generateToken();
  const now = new Date().toISOString();

  try {
    await prisma.assessment.create({
      data: { sessionToken, status: 'started' },
    });
  } catch (_dbErr) {
    // DB offline — use JSON store
    const store = readStore();
    store.assessments.push({
      id: generateId(),
      sessionToken,
      status: 'started',
      quickAnswers: null,
      detailedAnswers: null,
      recommendation: null,
      consentGiven: false,
      consentVersion: null,
      consentAt: null,
      contactName: null,
      contactEmail: null,
      contactPhone: null,
      preferredContact: null,
      preferredLanguage: null,
      preferredDay: null,
      preferredTime: null,
      serviceRequested: null,
      adminNotes: null,
      assignedRaqiId: null,
      bookingId: null,
      submittedAt: null,
      createdAt: now,
      updatedAt: now,
    });
    writeStore(store);
  }

  return res.status(201).json({ success: true, sessionToken });
}

/**
 * POST /api/assessment/quick
 * Saves Stage 1 (quick) answers and returns a recommendation.
 * Body: { sessionToken, answers: { q1, q2, q3, q4, q5 } }
 */
async function saveQuickAssessment(req, res) {
  const { sessionToken, answers } = req.body;

  if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.length !== 64) {
    return res.status(400).json({ success: false, message: 'رمز الجلسة غير صالح.' });
  }

  const clean = sanitizeAnswers(answers);
  if (!clean || Object.keys(clean).length === 0) {
    return res.status(400).json({ success: false, message: 'يرجى الإجابة على الأسئلة.' });
  }

  const recommendation = deriveRecommendation(clean);
  const now = new Date().toISOString();

  try {
    await prisma.assessment.update({
      where: { sessionToken },
      data: {
        quickAnswers: JSON.stringify(clean),
        status: 'quick_completed',
        recommendation,
        serviceRequested: recommendation,
      },
    });
  } catch (_dbErr) {
    const store = readStore();
    const idx = store.assessments.findIndex(a => a.sessionToken === sessionToken);
    if (idx !== -1) {
      store.assessments[idx] = {
        ...store.assessments[idx],
        quickAnswers: JSON.stringify(clean),
        status: 'quick_completed',
        recommendation,
        serviceRequested: recommendation,
        updatedAt: now,
      };
    } else {
      // Session created before store was written — create it now
      store.assessments.push({
        id: generateId(),
        sessionToken,
        status: 'quick_completed',
        quickAnswers: JSON.stringify(clean),
        detailedAnswers: null,
        recommendation,
        consentGiven: false,
        consentVersion: null,
        consentAt: null,
        contactName: null,
        contactEmail: null,
        contactPhone: null,
        preferredContact: null,
        preferredLanguage: null,
        preferredDay: null,
        preferredTime: null,
        serviceRequested: recommendation,
        adminNotes: null,
        assignedRaqiId: null,
        bookingId: null,
        submittedAt: null,
        createdAt: now,
        updatedAt: now,
      });
    }
    writeStore(store);
  }

  return res.json({ success: true, recommendation });
}

/**
 * POST /api/assessment/detailed
 * Saves Stage 2 detailed answers + explicit consent + contact info.
 * Body: { sessionToken, detailedAnswers, consent, contactName, contactEmail,
 *         contactPhone, preferredContact, preferredLanguage, preferredDay, preferredTime }
 */
async function saveDetailedAssessment(req, res) {
  const {
    sessionToken,
    detailedAnswers,
    consent,
    contactName,
    contactEmail,
    contactPhone,
    preferredContact,
    preferredLanguage,
    preferredDay,
    preferredTime,
  } = req.body;

  if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.length !== 64) {
    return res.status(400).json({ success: false, message: 'رمز الجلسة غير صالح.' });
  }

  if (!consent) {
    return res.status(400).json({ success: false, message: 'يجب الموافقة على سياسة الخصوصية لإرسال الاستبيان.' });
  }

  // Contact info is mandatory (Name & WhatsApp phone required)
  const trimmedName = contactName ? String(contactName).trim() : '';
  const trimmedPhone = contactPhone ? String(contactPhone).trim() : '';

  if (!trimmedName || !trimmedPhone) {
    return res.status(400).json({
      success: false,
      message: 'الاسم الكريم ورقم الواتساب مطلوبان لإرسال الطلب.',
    });
  }

  if (trimmedPhone.length < 6 || trimmedPhone.length > 25) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال رقم واتساب صحيح.' });
  }

  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    return res.status(400).json({ success: false, message: 'البريد الإلكتروني غير صالح.' });
  }

  // Only keep allowed keys in detailed answers
  const allowedDetailed = ['sectionA', 'sectionB', 'sectionC', 'sectionD', 'sectionE', 'sectionF'];
  let cleanDetailed = null;
  if (detailedAnswers && typeof detailedAnswers === 'object') {
    cleanDetailed = {};
    for (const k of allowedDetailed) {
      if (detailedAnswers[k] !== undefined) {
        cleanDetailed[k] = detailedAnswers[k];
      }
    }
  }

  const now = new Date().toISOString();
  const data = {
    detailedAnswers: cleanDetailed ? JSON.stringify(cleanDetailed) : null,
    status: 'submitted',
    consentGiven: true,
    consentVersion: '1.0',
    consentAt: new Date(),
    contactName: trimmedName.slice(0, 100),
    contactEmail: contactEmail ? String(contactEmail).slice(0, 150) : null,
    contactPhone: trimmedPhone.slice(0, 25),
    preferredContact: 'whatsapp', // WhatsApp only
    preferredLanguage: preferredLanguage || 'ar',
    preferredDay: preferredDay || null,
    preferredTime: preferredTime || null,
    submittedAt: new Date(),
  };

  try {
    await prisma.assessment.update({
      where: { sessionToken },
      data,
    });
  } catch (_dbErr) {
    const store = readStore();
    const idx = store.assessments.findIndex(a => a.sessionToken === sessionToken);
    const record = {
      id: generateId(),
      sessionToken,
      status: 'submitted',
      quickAnswers: null,
      detailedAnswers: data.detailedAnswers,
      recommendation: null,
      consentGiven: true,
      consentVersion: '1.0',
      consentAt: now,
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      preferredContact: data.preferredContact,
      preferredLanguage: data.preferredLanguage,
      preferredDay: data.preferredDay,
      preferredTime: data.preferredTime,
      serviceRequested: null,
      adminNotes: null,
      assignedRaqiId: null,
      bookingId: null,
      submittedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    if (idx !== -1) {
      store.assessments[idx] = { ...store.assessments[idx], ...record, id: store.assessments[idx].id };
    } else {
      store.assessments.push(record);
    }
    writeStore(store);
  }

  return res.json({ success: true, message: 'تم إرسال الاستبيان بنجاح. سيتواصل معك فريقنا في أقرب وقت.' });
}

/**
 * GET /api/assessment/status/:token
 * Returns the assessment status for a given session token (self-service, public).
 */
async function getAssessmentStatus(req, res) {
  const { token } = req.params;

  if (!token || token.length !== 64) {
    return res.status(400).json({ success: false, message: 'رمز الجلسة غير صالح.' });
  }

  try {
    const record = await prisma.assessment.findUnique({
      where: { sessionToken: token },
      select: {
        status: true,
        recommendation: true,
        serviceRequested: true,
        submittedAt: true,
        createdAt: true,
      },
    });
    if (!record) return res.status(404).json({ success: false, message: 'الجلسة غير موجودة.' });
    return res.json({ success: true, data: record });
  } catch (_dbErr) {
    const store = readStore();
    const record = store.assessments.find(a => a.sessionToken === token);
    if (!record) return res.status(404).json({ success: false, message: 'الجلسة غير موجودة.' });
    return res.json({
      success: true,
      data: {
        status: record.status,
        recommendation: record.recommendation,
        serviceRequested: record.serviceRequested,
        submittedAt: record.submittedAt,
        createdAt: record.createdAt,
      },
    });
  }
}

/**
 * DELETE /api/assessment/:token
 * Visitor deletes their own assessment (GDPR right to erasure).
 */
async function deleteOwnAssessment(req, res) {
  const { token } = req.params;

  if (!token || token.length !== 64) {
    return res.status(400).json({ success: false, message: 'رمز الجلسة غير صالح.' });
  }

  try {
    await prisma.assessment.delete({ where: { sessionToken: token } });
  } catch (_dbErr) {
    const store = readStore();
    const before = store.assessments.length;
    store.assessments = store.assessments.filter(a => a.sessionToken !== token);
    if (store.assessments.length === before) {
      return res.status(404).json({ success: false, message: 'الجلسة غير موجودة.' });
    }
    writeStore(store);
  }

  return res.json({ success: true, message: 'تم حذف بياناتك بنجاح.' });
}

// ── ADMIN ENDPOINTS (authenticated, ADMIN role only) ──────────────────────────

/**
 * GET /api/admin/assessments
 * List all assessments (paginated). ADMIN only.
 * Query: page, limit, status, search
 */
async function adminListAssessments(req, res) {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);
  const status = req.query.status || null;
  const search = req.query.search || null;

  try {
    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { contactName: { contains: search, mode: 'insensitive' } },
        { contactEmail: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.assessment.count({ where }),
      prisma.assessment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          status: true,
          recommendation: true,
          serviceRequested: true,
          contactName: true,
          contactEmail: true,
          contactPhone: true,
          preferredContact: true,
          preferredDay: true,
          preferredTime: true,
          consentGiven: true,
          assignedRaqiId: true,
          adminNotes: true,
          submittedAt: true,
          createdAt: true,
        },
      }),
    ]);

    return res.json({
      success: true,
      data: items,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (_dbErr) {
    const store = readStore();
    let items = [...store.assessments];
    if (status) items = items.filter(a => a.status === status);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(a =>
        (a.contactName || '').toLowerCase().includes(q) ||
        (a.contactEmail || '').toLowerCase().includes(q)
      );
    }
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const total = items.length;
    const paged = items.slice((page - 1) * limit, page * limit);
    return res.json({
      success: true,
      data: paged.map(a => ({
        id: a.id,
        status: a.status,
        recommendation: a.recommendation,
        serviceRequested: a.serviceRequested,
        contactName: a.contactName,
        contactEmail: a.contactEmail,
        contactPhone: a.contactPhone,
        preferredContact: a.preferredContact,
        preferredDay: a.preferredDay,
        preferredTime: a.preferredTime,
        consentGiven: a.consentGiven,
        assignedRaqiId: a.assignedRaqiId,
        adminNotes: a.adminNotes,
        submittedAt: a.submittedAt,
        createdAt: a.createdAt,
      })),
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  }
}

/**
 * GET /api/admin/assessments/metrics
 * Returns aggregated metrics for the admin dashboard. ADMIN only.
 */
async function adminGetMetrics(req, res) {
  try {
    const [total, started, quick, detailed, submitted, converted] = await Promise.all([
      prisma.assessment.count(),
      prisma.assessment.count({ where: { status: 'started' } }),
      prisma.assessment.count({ where: { status: 'quick_completed' } }),
      prisma.assessment.count({ where: { status: 'detailed_started' } }),
      prisma.assessment.count({ where: { status: 'submitted' } }),
      prisma.assessment.count({ where: { status: 'converted' } }),
    ]);
    const abandoned = started;
    const conversionRate = total > 0 ? Math.round((submitted / total) * 100) : 0;
    return res.json({
      success: true,
      data: { total, started, quick, detailed, submitted, converted, abandoned, conversionRate },
    });
  } catch (_dbErr) {
    const store = readStore();
    const a = store.assessments;
    const count = s => a.filter(x => x.status === s).length;
    const total = a.length;
    const submitted = count('submitted');
    return res.json({
      success: true,
      data: {
        total,
        started: count('started'),
        quick: count('quick_completed'),
        detailed: count('detailed_started'),
        submitted,
        converted: count('converted'),
        abandoned: count('started'),
        conversionRate: total > 0 ? Math.round((submitted / total) * 100) : 0,
      },
    });
  }
}

/**
 * GET /api/admin/assessments/:id
 * Full detail view including answers. ADMIN only.
 */
async function adminGetAssessment(req, res) {
  const { id } = req.params;

  try {
    const record = await prisma.assessment.findUnique({ where: { id } });
    if (!record) return res.status(404).json({ success: false, message: 'التشخيص غير موجود.' });
    return res.json({ success: true, data: record });
  } catch (_dbErr) {
    const store = readStore();
    const record = store.assessments.find(a => a.id === id);
    if (!record) return res.status(404).json({ success: false, message: 'التشخيص غير موجود.' });
    return res.json({ success: true, data: record });
  }
}

/**
 * PATCH /api/admin/assessments/:id
 * Update status, notes, assigned raqi. ADMIN only.
 * Body: { status, adminNotes, assignedRaqiId, bookingId }
 */
async function adminUpdateAssessment(req, res) {
  const { id } = req.params;
  const { status, adminNotes, assignedRaqiId, bookingId } = req.body;

  const allowedStatuses = ['started', 'quick_completed', 'detailed_started', 'submitted', 'under_review', 'contacted', 'converted', 'closed'];
  if (status && !allowedStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'الحالة المحددة غير صالحة.' });
  }

  const updateData = {};
  if (status !== undefined) updateData.status = status;
  if (adminNotes !== undefined) updateData.adminNotes = String(adminNotes).slice(0, 2000);
  if (assignedRaqiId !== undefined) updateData.assignedRaqiId = assignedRaqiId || null;
  if (bookingId !== undefined) updateData.bookingId = bookingId || null;

  try {
    const record = await prisma.assessment.update({ where: { id }, data: updateData });
    return res.json({ success: true, data: record });
  } catch (_dbErr) {
    const store = readStore();
    const idx = store.assessments.findIndex(a => a.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'التشخيص غير موجود.' });
    store.assessments[idx] = { ...store.assessments[idx], ...updateData, updatedAt: new Date().toISOString() };
    writeStore(store);
    return res.json({ success: true, data: store.assessments[idx] });
  }
}

/**
 * DELETE /api/admin/assessments/:id
 * Hard delete. ADMIN only.
 */
async function adminDeleteAssessment(req, res) {
  const { id } = req.params;

  try {
    await prisma.assessment.delete({ where: { id } });
  } catch (_dbErr) {
    const store = readStore();
    const before = store.assessments.length;
    store.assessments = store.assessments.filter(a => a.id !== id);
    if (store.assessments.length === before) {
      return res.status(404).json({ success: false, message: 'التشخيص غير موجود.' });
    }
    writeStore(store);
  }

  return res.json({ success: true, message: 'تم حذف التشخيص بنجاح.' });
}

module.exports = {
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
};
