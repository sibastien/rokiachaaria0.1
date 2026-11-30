import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';

import {
  robotsTxtPath,
  articlesJsonPath,
  seoMetadataJsonPath,
  seoRedirectsJsonPath,
  seoIndexingLogsJsonPath,
} from '../config/paths';

const SITE_URL = process.env.SITE_URL || 'https://roqiaonline.com';
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || 'c03fa41f17e04505bf775083a2169572';
const ROBOTS_PATH = robotsTxtPath;
const LOCAL_ARTICLES_FILE = articlesJsonPath;
const LOCAL_SEO_FILE = seoMetadataJsonPath;
const LOCAL_REDIRECTS_FILE = seoRedirectsJsonPath;
const LOCAL_INDEXING_FILE = seoIndexingLogsJsonPath;

const DEFAULT_PAGES = [
  {
    pageKey: 'home',
    pageUrl: `${SITE_URL}/`,
    metaTitle: 'الرقية الشرعية أونلاين | سكينة وطمأنينة بين يديك',
    metaDesc:
      'منصة إسلامية موثوقة لجلسات الرقية الشرعية المباشرة عبر الإنترنت والاستشارات الإيمانية وفق الكتاب والسنة بفتاوى معتمدة ورقاة مجازين.',
  },
  {
    pageKey: 'articles',
    pageUrl: `${SITE_URL}/blog`,
    metaTitle: 'مدونة الشفاء — مقالات الرقية الشرعية والطب النبوي',
    metaDesc:
      'مقالات علمية شرعية متخصصة في الرقية الشرعية، الطب النبوي، الأذكار والتحصين، والعلاج من العين والحسد والسحر وفق منهج أهل السنة والجماعة.',
  },
  {
    pageKey: 'forum',
    pageUrl: `${SITE_URL}/forum`,
    metaTitle: 'منتدى السكينة — مجتمع الرقية الشرعية والاستفسارات',
    metaDesc:
      'مجتمع إسلامي معتمد لطرح استفسارات الرقية الشرعية وتجارب الشفاء بإشراف مباشر من رقاة المنصة ومشايخها.',
  },
  {
    pageKey: 'portal',
    pageUrl: `${SITE_URL}/dashboard`,
    metaTitle: 'بوابة المريض — منصة الرقية الشرعية أونلاين',
    metaDesc:
      'إدارة مواعيد جلسات الرقية الشرعية ومتابعة خطط الاستشفاء والتواصل مع الراقي.',
  },
];

@Injectable()
export class SeoService {
  private sitemapCache = {
    xml: null as string | null,
    generatedAt: null as string | null,
    totalUrls: 0,
  };

  constructor(private readonly prisma: PrismaService) {}

  private getLocalArticleList(): any[] {
    if (!fs.existsSync(LOCAL_ARTICLES_FILE)) return [];
    try {
      return JSON.parse(fs.readFileSync(LOCAL_ARTICLES_FILE, 'utf-8'));
    } catch (_) {
      return [];
    }
  }

  private saveLocalArticleList(articles: any[]) {
    try {
      fs.writeFileSync(LOCAL_ARTICLES_FILE, JSON.stringify(articles, null, 2), 'utf-8');
    } catch (err: any) {
      console.error('[SEO Controller] Error saving local articles:', err.message);
    }
  }

  private getLocalSeoMetaMap(): Record<string, any> {
    if (!fs.existsSync(LOCAL_SEO_FILE)) return {};
    try {
      return JSON.parse(fs.readFileSync(LOCAL_SEO_FILE, 'utf-8'));
    } catch (_) {
      return {};
    }
  }

  private saveLocalSeoMetaMap(map: Record<string, any>) {
    try {
      fs.writeFileSync(LOCAL_SEO_FILE, JSON.stringify(map, null, 2), 'utf-8');
    } catch (err: any) {
      console.error('[SEO Controller] Error saving local SEO metadata:', err.message);
    }
  }

  getLocalRedirects(): any[] {
    if (!fs.existsSync(LOCAL_REDIRECTS_FILE)) return [];
    try {
      return JSON.parse(fs.readFileSync(LOCAL_REDIRECTS_FILE, 'utf-8'));
    } catch (_) {
      return [];
    }
  }

  private saveLocalRedirects(redirects: any[]) {
    try {
      fs.writeFileSync(LOCAL_REDIRECTS_FILE, JSON.stringify(redirects, null, 2), 'utf-8');
    } catch (err: any) {
      console.error('[SEO Controller] Error saving local redirects:', err.message);
    }
  }

  private getLocalIndexingLogs(): any[] {
    if (!fs.existsSync(LOCAL_INDEXING_FILE)) return [];
    try {
      return JSON.parse(fs.readFileSync(LOCAL_INDEXING_FILE, 'utf-8'));
    } catch (_) {
      return [];
    }
  }

  private saveLocalIndexingLogs(logs: any[]) {
    try {
      fs.writeFileSync(LOCAL_INDEXING_FILE, JSON.stringify(logs, null, 2), 'utf-8');
    } catch (err: any) {
      console.error('[SEO Controller] Error saving local indexing logs:', err.message);
    }
  }

  async getAllUnifiedPages(): Promise<any[]> {
    const metaMap = this.getLocalSeoMetaMap();

    let dbPages: any[] = [];
    try {
      dbPages = await this.prisma.seoPageMeta.findMany({ orderBy: { updatedAt: 'desc' } });
    } catch (_) {}

    dbPages.forEach((p) => {
      if (!metaMap[p.pageKey]) {
        metaMap[p.pageKey] = {
          pageKey: p.pageKey,
          pageUrl: p.pageUrl,
          metaTitle: p.metaTitle,
          metaDesc: p.metaDesc,
          keywords: p.keywords,
          canonical: p.canonical,
          ogTitle: p.ogTitle,
          ogDesc: p.ogDesc,
          ogImage: p.ogImage,
          twitterCard: p.twitterCard,
          robotsIndex: p.robotsIndex,
          robotsFollow: p.robotsFollow,
          schemaJson: p.schemaJson,
          focusKeyword: p.focusKeyword,
          updatedAt: p.updatedAt,
        };
      }
    });

    let articles: any[] = [];
    try {
      articles = await this.prisma.article.findMany({
        where: { deletedAt: null },
        select: { id: true, slug: true, title: true, excerpt: true, publishedAt: true },
        orderBy: { publishedAt: 'desc' },
      });
    } catch (_) {
      articles = this.getLocalArticleList();
    }

    const staticList = DEFAULT_PAGES.map((p) => {
      const custom = metaMap[p.pageKey] || {};
      return {
        type: 'static',
        pageKey: p.pageKey,
        pageUrl: custom.pageUrl || p.pageUrl,
        metaTitle: custom.metaTitle || p.metaTitle,
        metaDesc: custom.metaDesc || p.metaDesc,
        focusKeyword: custom.focusKeyword || '',
        canonical: custom.canonical || custom.pageUrl || p.pageUrl,
        ogTitle: custom.ogTitle || custom.metaTitle || p.metaTitle,
        ogDesc: custom.ogDesc || custom.metaDesc || p.metaDesc,
        ogImage: custom.ogImage || null,
        twitterCard: custom.twitterCard || 'summary_large_image',
        robotsIndex: custom.robotsIndex !== false,
        robotsFollow: custom.robotsFollow !== false,
        schemaJson: custom.schemaJson || null,
        updatedAt: custom.updatedAt || new Date().toISOString(),
        label:
          p.pageKey === 'home'
            ? 'الرئيسية'
            : p.pageKey === 'articles'
            ? 'المدونة'
            : p.pageKey === 'forum'
            ? 'المنتدى'
            : 'بوابة المستخدم',
      };
    });

    const articleList = articles.map((art) => {
      const slug = art.slug || art.id;
      const key = `article:${slug}`;
      const custom = metaMap[key] || metaMap[`article:${art.id}`] || {};
      return {
        type: 'article',
        articleId: art.id,
        slug: slug,
        pageKey: key,
        pageUrl: `${SITE_URL}/article/${slug}`,
        metaTitle: custom.metaTitle || `${art.title} | مدونة الشفاء`,
        metaDesc: custom.metaDesc || art.excerpt || '',
        focusKeyword: custom.focusKeyword || '',
        canonical: custom.canonical || `${SITE_URL}/article/${slug}`,
        ogTitle: custom.ogTitle || art.title,
        ogDesc: custom.ogDesc || art.excerpt || '',
        ogImage: custom.ogImage || null,
        twitterCard: custom.twitterCard || 'summary_large_image',
        robotsIndex: custom.robotsIndex !== undefined ? custom.robotsIndex : true,
        robotsFollow: custom.robotsFollow !== undefined ? custom.robotsFollow : true,
        schemaJson: custom.schemaJson || null,
        updatedAt: custom.updatedAt || art.publishedAt || new Date().toISOString(),
        label: art.title,
      };
    });

    return [...staticList, ...articleList];
  }

  async getDashboardStats() {
    const allPages = await this.getAllUnifiedPages();
    const redirects = this.getLocalRedirects();
    const indexingLogs = this.getLocalIndexingLogs();

    let missingTitles = 0;
    let missingDescriptions = 0;
    let noindexPages = 0;
    let indexedEligible = 0;

    allPages.forEach((p) => {
      const title = (p.metaTitle || '').trim();
      const desc = (p.metaDesc || '').trim();
      if (!title) missingTitles++;
      if (!desc) missingDescriptions++;
      if (p.robotsIndex === false) noindexPages++;
      else indexedEligible++;
    });

    const activeRedirects = redirects.filter((r) => r.isActive !== false).length;

    return {
      success: true,
      stats: {
        totalPages: allPages.length,
        indexedEligible,
        noindexPages,
        missingTitles,
        missingDescriptions,
        activeRedirects,
        totalRedirects: redirects.length,
        totalIndexNowSubmissions: indexingLogs.length,
      },
    };
  }

  async listPageMeta() {
    const pages = await this.getAllUnifiedPages();
    return { success: true, pages };
  }

  async getPageMeta(pageKey: string) {
    const pages = await this.getAllUnifiedPages();
    const page = pages.find((p) => p.pageKey === pageKey);
    if (!page) throw new NotFoundException('الصفحة غير موجودة.');
    return { success: true, page };
  }

  async savePageMeta(pageKey: string, body: any) {
    const map = this.getLocalSeoMetaMap();
    map[pageKey] = {
      ...map[pageKey],
      ...body,
      pageKey,
      updatedAt: new Date().toISOString(),
    };
    this.saveLocalSeoMetaMap(map);

    try {
      await this.prisma.seoPageMeta.upsert({
        where: { pageKey },
        update: {
          metaTitle: body.metaTitle,
          metaDesc: body.metaDesc,
          keywords: body.keywords,
          canonical: body.canonical,
          ogTitle: body.ogTitle,
          ogDesc: body.ogDesc,
          ogImage: body.ogImage,
          twitterCard: body.twitterCard,
          robotsIndex: body.robotsIndex,
          robotsFollow: body.robotsFollow,
          schemaJson: body.schemaJson,
          focusKeyword: body.focusKeyword,
        },
        create: {
          pageKey,
          pageUrl: body.pageUrl || `${SITE_URL}/${pageKey}`,
          metaTitle: body.metaTitle,
          metaDesc: body.metaDesc,
          keywords: body.keywords,
          canonical: body.canonical,
          ogTitle: body.ogTitle,
          ogDesc: body.ogDesc,
          ogImage: body.ogImage,
          twitterCard: body.twitterCard,
          robotsIndex: body.robotsIndex !== false,
          robotsFollow: body.robotsFollow !== false,
          schemaJson: body.schemaJson,
          focusKeyword: body.focusKeyword,
        },
      });
    } catch (_) {}

    return { success: true, message: 'تم حفظ بيانات الـ SEO بنجاح.', page: map[pageKey] };
  }

  async generateSitemapXml(): Promise<string> {
    const allPages = await this.getAllUnifiedPages();
    const eligible = allPages.filter((p) => p.robotsIndex !== false);

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    eligible.forEach((p) => {
      const loc = p.pageUrl || `${SITE_URL}/`;
      const lastmod = p.updatedAt ? new Date(p.updatedAt).toISOString().split('T')[0] : '2026-01-01';
      const changefreq = p.type === 'static' ? 'weekly' : 'daily';
      const priority = p.pageKey === 'home' ? '1.0' : p.type === 'static' ? '0.8' : '0.6';

      xml += `  <url>\n`;
      xml += `    <loc>${loc}</loc>\n`;
      xml += `    <lastmod>${lastmod}</lastmod>\n`;
      xml += `    <changefreq>${changefreq}</changefreq>\n`;
      xml += `    <priority>${priority}</priority>\n`;
      xml += `  </url>\n`;
    });

    xml += `</urlset>`;

    this.sitemapCache = {
      xml,
      generatedAt: new Date().toISOString(),
      totalUrls: eligible.length,
    };

    return xml;
  }

  getSitemapStatus() {
    return {
      success: true,
      status: {
        totalUrls: this.sitemapCache.totalUrls,
        generatedAt: this.sitemapCache.generatedAt,
        sitemapUrl: `${SITE_URL}/sitemap.xml`,
      },
    };
  }

  getIndexNowKey(): string {
    return INDEXNOW_KEY;
  }

  getRobots(): { content: string } {
    if (fs.existsSync(ROBOTS_PATH)) {
      return { content: fs.readFileSync(ROBOTS_PATH, 'utf-8') };
    }
    return {
      content: `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /dashboard/\nSitemap: ${SITE_URL}/sitemap.xml\n`,
    };
  }

  saveRobots(content: string) {
    fs.writeFileSync(ROBOTS_PATH, content, 'utf-8');
    return { success: true, message: 'تم تحديث ملف robots.txt بنجاح.' };
  }

  listRedirects() {
    const redirects = this.getLocalRedirects();
    return { success: true, redirects };
  }

  createRedirect(data: any) {
    const { fromPath, toUrl, statusCode, note } = data;
    const redirects = this.getLocalRedirects();

    const newRedirect = {
      id: `red_${Date.now()}`,
      fromPath: fromPath.trim(),
      toUrl: toUrl.trim(),
      statusCode: statusCode ? parseInt(statusCode, 10) : 301,
      note: note || '',
      isActive: true,
      hitsCount: 0,
      createdAt: new Date().toISOString(),
    };

    redirects.push(newRedirect);
    this.saveLocalRedirects(redirects);

    return { success: true, message: 'تم إنشاء قاعدة التحويل بنجاح.', redirect: newRedirect };
  }

  toggleRedirect(id: string) {
    const redirects = this.getLocalRedirects();
    const item = redirects.find((r) => r.id === id);
    if (!item) throw new NotFoundException('قاعدة التحويل غير موجودة.');
    item.isActive = !item.isActive;
    this.saveLocalRedirects(redirects);
    return { success: true, message: 'تم تغيير حالة التحويل.', redirect: item };
  }

  deleteRedirect(id: string) {
    let redirects = this.getLocalRedirects();
    redirects = redirects.filter((r) => r.id !== id);
    this.saveLocalRedirects(redirects);
    return { success: true, message: 'تم حذف قاعدة التحويل.' };
  }
}
