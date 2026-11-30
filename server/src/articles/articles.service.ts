import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';

import { articlesJsonPath } from '../config/paths';

const LOCAL_ARTICLES_FILE = articlesJsonPath;

@Injectable()
export class ArticlesService {
  constructor(private readonly prisma: PrismaService) {}

  private getLocalArticles(): any[] {
    if (!fs.existsSync(LOCAL_ARTICLES_FILE)) return [];
    try {
      const raw = JSON.parse(fs.readFileSync(LOCAL_ARTICLES_FILE, 'utf-8'));
      return raw.map((a: any) => ({
        id: a.id,
        slug: a.slug || a.id,
        title: a.title,
        excerpt: a.excerpt,
        content: a.content,
        categoryKey: a.category_id || a.categoryKey,
        categoryName: a.category_name || a.categoryName,
        author: a.author,
        readTime: a.read_time || a.readTime || '5 دقائق',
        coverImage: a.cover_image_url || a.coverImage || null,
        publishedAt: a.published_at ? new Date(a.published_at) : new Date(a.createdAt || Date.now()),
        faq: a.faq || [],
        tags: a.tags || [],
        metaTitle: a.meta_title || null,
        metaDescription: a.meta_description || null,
      }));
    } catch (_) {
      return [];
    }
  }

  async getArticles(category?: string, search?: string, page = 1, limit = 50) {
    const p = Math.max(1, page);
    const l = Math.min(100, limit);
    const skip = (p - 1) * l;
    const s = search ? search.trim().toLowerCase() : '';

    try {
      const where: any = {
        deletedAt: null,
        ...(category && category !== 'all' && { categoryKey: category }),
        ...(s && {
          OR: [
            { title: { contains: s, mode: 'insensitive' } },
            { excerpt: { contains: s, mode: 'insensitive' } },
          ],
        }),
      };

      const [articles, total] = await Promise.all([
        this.prisma.article.findMany({
          where,
          skip,
          take: l,
          orderBy: { publishedAt: 'desc' },
          select: {
            id: true,
            slug: true,
            title: true,
            excerpt: true,
            categoryKey: true,
            categoryName: true,
            author: true,
            readTime: true,
            coverImage: true,
            publishedAt: true,
          },
        }),
        this.prisma.article.count({ where }),
      ]);

      if (articles && articles.length > 0) {
        const categories = await this.prisma.article.groupBy({
          by: ['categoryKey', 'categoryName'],
          where: { deletedAt: null },
        });

        return {
          success: true,
          data: articles,
          articles: articles,
          categories: categories.map((c) => ({ key: c.categoryKey, name: c.categoryName })),
          pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
        };
      }
    } catch (_) {
      // Offline DB fallback
    }

    const localList = this.getLocalArticles();
    let filtered = localList;
    if (category && category !== 'all') {
      filtered = filtered.filter((a) => a.categoryKey === category);
    }
    if (s) {
      filtered = filtered.filter(
        (a) =>
          (a.title && a.title.toLowerCase().includes(s)) ||
          (a.excerpt && a.excerpt.toLowerCase().includes(s)) ||
          (a.author && a.author.toLowerCase().includes(s)),
      );
    }

    filtered.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    const total = filtered.length;
    const paged = filtered.slice(skip, skip + l);

    const catMap = new Map();
    localList.forEach((a) => {
      if (a.categoryKey && !catMap.has(a.categoryKey)) {
        catMap.set(a.categoryKey, a.categoryName || a.categoryKey);
      }
    });
    const categories = Array.from(catMap.entries()).map(([key, name]) => ({ key, name }));

    return {
      success: true,
      data: paged,
      articles: paged,
      categories,
      pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
    };
  }

  async getArticle(identifier: string) {
    let article = null;
    let allArticles: any[] = [];

    try {
      article = await this.prisma.article.findFirst({
        where: {
          OR: [{ id: identifier }, { slug: identifier }],
          deletedAt: null,
        },
      });

      if (article) {
        allArticles = await this.prisma.article.findMany({
          where: { deletedAt: null },
          take: 10,
          orderBy: { publishedAt: 'desc' },
          select: {
            id: true,
            slug: true,
            title: true,
            excerpt: true,
            categoryKey: true,
            categoryName: true,
            author: true,
            readTime: true,
            coverImage: true,
            publishedAt: true,
          },
        });
      }
    } catch (_) {
      // DB offline fallback
    }

    if (!article) {
      const local = this.getLocalArticles();
      article = local.find((a) => a.id === identifier || a.slug === identifier);
      allArticles = local;
    }

    if (!article) {
      throw new NotFoundException('المقال غير موجود.');
    }

    const currentId = article.id;
    const currentSlug = article.slug;
    const sameCategory = allArticles.filter(
      (a) => a.categoryKey === article.categoryKey && a.id !== currentId && a.slug !== currentSlug,
    );
    const others = allArticles.filter(
      (a) => a.categoryKey !== article.categoryKey && a.id !== currentId && a.slug !== currentSlug,
    );

    const related = [...sameCategory, ...others].slice(0, 4);

    return {
      success: true,
      article,
      related,
    };
  }

  async createArticle(data: any) {
    const { slug, title, excerpt, content, categoryKey, categoryName, author, readTime, coverImage } = data;
    const finalSlug = slug ? slug.trim().toLowerCase() : undefined;

    const article = await this.prisma.article.create({
      data: {
        slug: finalSlug,
        title,
        excerpt,
        content,
        categoryKey,
        categoryName,
        author,
        readTime,
        coverImage: coverImage || null,
      },
    });

    return { success: true, message: 'تم نشر المقال بنجاح.', article };
  }

  async updateArticle(id: string, data: any) {
    const existing = await this.prisma.article.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
        deletedAt: null,
      },
    });
    if (!existing) throw new NotFoundException('المقال غير موجود.');

    const { slug, title, excerpt, content, categoryKey, categoryName, author, readTime, coverImage } = data;

    const article = await this.prisma.article.update({
      where: { id: existing.id },
      data: {
        ...(slug && { slug: slug.trim().toLowerCase() }),
        ...(title && { title }),
        ...(excerpt && { excerpt }),
        ...(content && { content }),
        ...(categoryKey && { categoryKey }),
        ...(categoryName && { categoryName }),
        ...(author && { author }),
        ...(readTime && { readTime }),
        ...(coverImage !== undefined && { coverImage }),
      },
    });

    return { success: true, message: 'تم تحديث المقال بنجاح.', article };
  }

  async deleteArticle(id: string) {
    const existing = await this.prisma.article.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
        deletedAt: null,
      },
    });
    if (!existing) throw new NotFoundException('المقال غير موجود.');

    await this.prisma.article.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    return { success: true, message: 'تم حذف المقال بنجاح.' };
  }
}
