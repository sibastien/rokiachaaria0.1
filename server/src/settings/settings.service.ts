import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULT_SETTINGS = {
  id: 'default',
  bannerActive: true,
  bannerText: 'جميع الرقاة لدينا معتمدون ومجازون في قراءة القرآن الكريم والسنة النبوية الصحيحة بلا بدع',
  heroTitle: 'منصة الرقية الشرعية المعتمدة أونلاين',
  heroSubtitle:
    'تواصل مباشرة بالصوت والصورة مع نخبة من الرقاة والمشايخ المعتمدين والمجازين شرعياً في سرية وأمان تام',
  whatsapp: '+447453407856',
  supportEmail: 'support@roqia.com',
  sessionDuration: 45,
  bookingNotice: 'يجب تواجد محرم للنساء أثناء الجلسة المرئية',
};

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings() {
    try {
      let settings = await this.prisma.siteSetting.findUnique({
        where: { id: 'default' },
      });

      if (!settings) {
        settings = await this.prisma.siteSetting.create({
          data: DEFAULT_SETTINGS,
        });
      }

      return { success: true, data: settings };
    } catch (_) {
      return { success: true, data: DEFAULT_SETTINGS, fallback: true };
    }
  }

  async updateSettings(body: any) {
    const {
      bannerActive,
      bannerText,
      heroTitle,
      heroSubtitle,
      whatsapp,
      supportEmail,
      sessionDuration,
      bookingNotice,
    } = body;

    const updated = await this.prisma.siteSetting.upsert({
      where: { id: 'default' },
      update: {
        ...(bannerActive !== undefined && { bannerActive: Boolean(bannerActive) }),
        ...(bannerText !== undefined && { bannerText: String(bannerText).trim() }),
        ...(heroTitle !== undefined && { heroTitle: String(heroTitle).trim() }),
        ...(heroSubtitle !== undefined && { heroSubtitle: String(heroSubtitle).trim() }),
        ...(whatsapp !== undefined && { whatsapp: String(whatsapp).trim() }),
        ...(supportEmail !== undefined && { supportEmail: String(supportEmail).trim() }),
        ...(sessionDuration !== undefined && { sessionDuration: parseInt(sessionDuration, 10) || 45 }),
        ...(bookingNotice !== undefined && { bookingNotice: String(bookingNotice).trim() }),
      },
      create: {
        id: 'default',
        bannerActive: bannerActive !== undefined ? Boolean(bannerActive) : DEFAULT_SETTINGS.bannerActive,
        bannerText: bannerText ? String(bannerText).trim() : DEFAULT_SETTINGS.bannerText,
        heroTitle: heroTitle ? String(heroTitle).trim() : DEFAULT_SETTINGS.heroTitle,
        heroSubtitle: heroSubtitle ? String(heroSubtitle).trim() : DEFAULT_SETTINGS.heroSubtitle,
        whatsapp: whatsapp ? String(whatsapp).trim() : DEFAULT_SETTINGS.whatsapp,
        supportEmail: supportEmail ? String(supportEmail).trim() : DEFAULT_SETTINGS.supportEmail,
        sessionDuration: parseInt(sessionDuration, 10) || 45,
        bookingNotice: bookingNotice ? String(bookingNotice).trim() : DEFAULT_SETTINGS.bookingNotice,
      },
    });

    return {
      success: true,
      message: 'تم تحديث إعدادات ونصوص الموقع بنجاح في قاعدة البيانات.',
      data: updated,
    };
  }
}
