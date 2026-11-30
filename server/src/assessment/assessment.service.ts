import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

import { assessmentsJsonPath } from '../config/paths';

const STORE_PATH = assessmentsJsonPath;

function sanitizeAnswers(raw: any) {
  if (!raw || typeof raw !== 'object') return null;
  const allowed = ['q1', 'q2', 'q3', 'q4', 'q5'];
  const clean: Record<string, string> = {};
  for (const k of allowed) {
    if (raw[k] !== undefined) clean[k] = String(raw[k]).slice(0, 200);
  }
  return clean;
}

function deriveRecommendation(answers: any) {
  if (!answers) return 'information';
  const q5 = answers.q5 || '';
  if (q5.includes('رقية') || q5.includes('جلسة')) return 'ruqyah';
  if (q5.includes('استشارة') || q5.includes('توجيه') || q5.includes('توجه')) return 'consultation';
  if (q5.includes('برنامج') || q5.includes('متابعة')) return 'program';
  return 'information';
}

@Injectable()
export class AssessmentService {
  constructor(private readonly prisma: PrismaService) {}

  private readStore(): { assessments: any[] } {
    try {
      if (fs.existsSync(STORE_PATH)) {
        return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
      }
    } catch (_) {}
    return { assessments: [] };
  }

  private writeStore(data: any) {
    try {
      fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
      fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
    } catch (e: any) {
      console.error('[Assessment] JSON store write error:', e.message);
    }
  }

  private generateId() {
    return crypto.randomBytes(10).toString('hex');
  }

  private generateToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  async startAssessment() {
    const sessionToken = this.generateToken();
    const now = new Date().toISOString();

    try {
      await this.prisma.assessment.create({
        data: { sessionToken, status: 'started' },
      });
    } catch (_) {
      const store = this.readStore();
      store.assessments.push({
        id: this.generateId(),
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
      this.writeStore(store);
    }

    return { success: true, sessionToken };
  }

  async saveQuickAssessment(body: { sessionToken: string; answers: any }) {
    const { sessionToken, answers } = body;

    if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.length !== 64) {
      throw new BadRequestException('رمز الجلسة غير صالح.');
    }

    const clean = sanitizeAnswers(answers);
    if (!clean || Object.keys(clean).length === 0) {
      throw new BadRequestException('يرجى الإجابة على الأسئلة.');
    }

    const recommendation = deriveRecommendation(clean);
    const now = new Date().toISOString();

    try {
      await this.prisma.assessment.update({
        where: { sessionToken },
        data: {
          quickAnswers: JSON.stringify(clean),
          status: 'quick_completed',
          recommendation,
          serviceRequested: recommendation,
        },
      });
    } catch (_) {
      const store = this.readStore();
      const idx = store.assessments.findIndex((a) => a.sessionToken === sessionToken);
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
        store.assessments.push({
          id: this.generateId(),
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
      this.writeStore(store);
    }

    return { success: true, recommendation };
  }

  async saveDetailedAssessment(body: any) {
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
    } = body;

    if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.length !== 64) {
      throw new BadRequestException('رمز الجلسة غير صالح.');
    }

    if (!consent) {
      throw new BadRequestException('يجب الموافقة على سياسة الخصوصية لإرسال الاستبيان.');
    }

    const trimmedName = contactName ? String(contactName).trim() : '';
    const trimmedPhone = contactPhone ? String(contactPhone).trim() : '';

    if (!trimmedName || !trimmedPhone) {
      throw new BadRequestException('الاسم الكريم ورقم الواتساب مطلوبان لإرسال الطلب.');
    }

    if (trimmedPhone.length < 6 || trimmedPhone.length > 25) {
      throw new BadRequestException('يرجى إدخال رقم واتساب صحيح.');
    }

    const allowedDetailed = ['sectionA', 'sectionB', 'sectionC', 'sectionD', 'sectionE', 'sectionF'];
    let cleanDetailed: any = null;
    if (detailedAnswers && typeof detailedAnswers === 'object') {
      cleanDetailed = {};
      for (const k of allowedDetailed) {
        if (detailedAnswers[k] !== undefined) {
          cleanDetailed[k] = detailedAnswers[k];
        }
      }
    }

    const now = new Date().toISOString();
    const data: any = {
      detailedAnswers: cleanDetailed ? JSON.stringify(cleanDetailed) : null,
      status: 'submitted',
      consentGiven: true,
      consentVersion: '1.0',
      consentAt: new Date(),
      contactName: trimmedName.slice(0, 100),
      contactEmail: contactEmail ? String(contactEmail).slice(0, 150) : null,
      contactPhone: trimmedPhone.slice(0, 25),
      preferredContact: 'whatsapp',
      preferredLanguage: preferredLanguage || 'ar',
      preferredDay: preferredDay || null,
      preferredTime: preferredTime || null,
      submittedAt: new Date(),
    };

    try {
      await this.prisma.assessment.update({
        where: { sessionToken },
        data,
      });
    } catch (_) {
      const store = this.readStore();
      const idx = store.assessments.findIndex((a) => a.sessionToken === sessionToken);
      const record = {
        id: this.generateId(),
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
      this.writeStore(store);
    }

    return {
      success: true,
      message: 'تم إرسال الاستبيان بنجاح. سيتواصل معك فريقنا في أقرب وقت.',
    };
  }

  async getAssessmentStatus(token: string) {
    if (!token || token.length !== 64) {
      throw new BadRequestException('رمز الجلسة غير صالح.');
    }

    try {
      const record = await this.prisma.assessment.findUnique({
        where: { sessionToken: token },
        select: {
          status: true,
          recommendation: true,
          serviceRequested: true,
          submittedAt: true,
          createdAt: true,
        },
      });
      if (!record) throw new NotFoundException('الجلسة غير موجودة.');
      return { success: true, data: record };
    } catch (_) {
      const store = this.readStore();
      const record = store.assessments.find((a) => a.sessionToken === token);
      if (!record) throw new NotFoundException('الجلسة غير موجودة.');
      return {
        success: true,
        data: {
          status: record.status,
          recommendation: record.recommendation,
          serviceRequested: record.serviceRequested,
          submittedAt: record.submittedAt,
          createdAt: record.createdAt,
        },
      };
    }
  }

  async deleteOwnAssessment(token: string) {
    if (!token || token.length !== 64) {
      throw new BadRequestException('رمز الجلسة غير صالح.');
    }

    try {
      await this.prisma.assessment.delete({ where: { sessionToken: token } });
    } catch (_) {
      const store = this.readStore();
      const before = store.assessments.length;
      store.assessments = store.assessments.filter((a) => a.sessionToken !== token);
      if (store.assessments.length === before) {
        throw new NotFoundException('الجلسة غير موجودة.');
      }
      this.writeStore(store);
    }

    return { success: true, message: 'تم حذف بياناتك بنجاح.' };
  }

  async adminGetMetrics() {
    try {
      const [total, started, quick, detailed, submitted, converted] = await Promise.all([
        this.prisma.assessment.count(),
        this.prisma.assessment.count({ where: { status: 'started' } }),
        this.prisma.assessment.count({ where: { status: 'quick_completed' } }),
        this.prisma.assessment.count({ where: { status: 'detailed_started' } }),
        this.prisma.assessment.count({ where: { status: 'submitted' } }),
        this.prisma.assessment.count({ where: { status: 'converted' } }),
      ]);
      const abandoned = started;
      const conversionRate = total > 0 ? Math.round((submitted / total) * 100) : 0;
      return {
        success: true,
        data: { total, started, quick, detailed, submitted, converted, abandoned, conversionRate },
      };
    } catch (_) {
      const store = this.readStore();
      const a = store.assessments;
      const count = (s: string) => a.filter((x) => x.status === s).length;
      const total = a.length;
      const submitted = count('submitted');
      return {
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
      };
    }
  }

  async adminListAssessments(page = 1, limit = 20, status?: string, search?: string) {
    const p = Math.max(1, page);
    const l = Math.min(50, limit);

    try {
      const where: any = {};
      if (status) where.status = status;
      if (search) {
        where.OR = [
          { contactName: { contains: search, mode: 'insensitive' } },
          { contactEmail: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [total, items] = await Promise.all([
        this.prisma.assessment.count({ where }),
        this.prisma.assessment.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (p - 1) * l,
          take: l,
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

      return {
        success: true,
        data: items,
        pagination: { total, page: p, limit: l, pages: Math.ceil(total / l) },
      };
    } catch (_) {
      const store = this.readStore();
      let items = [...store.assessments];
      if (status) items = items.filter((a) => a.status === status);
      if (search) {
        const q = search.toLowerCase();
        items = items.filter(
          (a) =>
            (a.contactName || '').toLowerCase().includes(q) ||
            (a.contactEmail || '').toLowerCase().includes(q),
        );
      }
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      const total = items.length;
      const paged = items.slice((p - 1) * l, p * l);
      return {
        success: true,
        data: paged,
        pagination: { total, page: p, limit: l, pages: Math.ceil(total / l) },
      };
    }
  }

  async adminGetAssessment(id: string) {
    try {
      const record = await this.prisma.assessment.findUnique({ where: { id } });
      if (!record) throw new NotFoundException('الاستبيان غير موجود.');
      return { success: true, data: record };
    } catch (_) {
      const store = this.readStore();
      const record = store.assessments.find((a) => a.id === id);
      if (!record) throw new NotFoundException('الاستبيان غير موجود.');
      return { success: true, data: record };
    }
  }

  async adminUpdateAssessment(id: string, body: any) {
    try {
      const record = await this.prisma.assessment.update({
        where: { id },
        data: body,
      });
      return { success: true, message: 'تم تحديث الاستبيان بنجاح.', data: record };
    } catch (_) {
      const store = this.readStore();
      const idx = store.assessments.findIndex((a) => a.id === id);
      if (idx === -1) throw new NotFoundException('الاستبيان غير موجود.');
      store.assessments[idx] = { ...store.assessments[idx], ...body, updatedAt: new Date().toISOString() };
      this.writeStore(store);
      return { success: true, message: 'تم تحديث الاستبيان بنجاح.', data: store.assessments[idx] };
    }
  }

  async adminDeleteAssessment(id: string) {
    try {
      await this.prisma.assessment.delete({ where: { id } });
    } catch (_) {
      const store = this.readStore();
      store.assessments = store.assessments.filter((a) => a.id !== id);
      this.writeStore(store);
    }
    return { success: true, message: 'تم حذف الاستبيان بنجاح.' };
  }
}
