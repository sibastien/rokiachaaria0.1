import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULT_CATEGORIES = [
  {
    slug: 'sharia-inquiries',
    name: 'استفسارات شرعية وعقائدية',
    description: 'أسئلة الرقية الشرعية والأحكام الفقهية المتعلقة بالتداوي بالقرآن والتحصين',
    icon: 'help-circle',
    orderIndex: 1,
  },
  {
    slug: 'healing-experiences',
    name: 'تجارب وقصص الشفاء',
    description: 'مشاركات وتجارب الأعضاء الواقعية في الاستشفاء بكتاب الله والتخلص من الأذى',
    icon: 'heart-pulse',
    orderIndex: 2,
  },
  {
    slug: 'adhkar-protection',
    name: 'أدعية وأذكار التحصين',
    description: 'الأدعية المأثورة عن النبي ﷺ وأذكار الصباح والمساء لحفظ النفس والأهل',
    icon: 'shield',
    orderIndex: 3,
  },
  {
    slug: 'ruqyah-discussions',
    name: 'حوارات ونقاشات عامة',
    description: 'نقاشات هادفة حول التداوي بالقرآن والسنة وتبادل النصائح والإرشادات',
    icon: 'messages-square',
    orderIndex: 4,
  },
];

@Injectable()
export class ForumService {
  constructor(private readonly prisma: PrismaService) {}

  private async logModeration(
    moderatorId: string,
    action: string,
    targetType: string,
    targetId: string,
    reason: string | null = null,
    metadata: any = null,
  ) {
    try {
      await this.prisma.moderationLog.create({
        data: {
          moderatorId,
          action,
          targetType,
          targetId,
          reason,
          metadata: metadata ? JSON.stringify(metadata) : null,
        },
      });
    } catch (e: any) {
      console.warn('[ModerationLog] Failed to record log:', e.message);
    }
  }

  // ── Categories ────────────────────────────────────────────────────────────
  async getCategories() {
    try {
      const count = await this.prisma.forumCategory.count();
      if (count === 0) {
        for (const cat of DEFAULT_CATEGORIES) {
          await this.prisma.forumCategory.create({ data: cat }).catch(() => {});
        }
      }

      const categories = await this.prisma.forumCategory.findMany({
        where: { isActive: true },
        orderBy: { orderIndex: 'asc' },
        include: {
          _count: {
            select: {
              posts: { where: { status: 'APPROVED', deletedAt: null } },
            },
          },
        },
      });

      return {
        success: true,
        data: categories.map((c) => ({
          ...c,
          postsCount: c._count.posts,
        })),
      };
    } catch (_) {
      return {
        success: true,
        data: DEFAULT_CATEGORIES.map((c, i) => ({ id: `cat-${i}`, ...c, postsCount: 0 })),
      };
    }
  }

  async createCategory(data: any) {
    const { name, slug, description, icon, orderIndex } = data;
    const cat = await this.prisma.forumCategory.create({
      data: {
        name,
        slug: slug.trim().toLowerCase(),
        description: description || null,
        icon: icon || 'message-square',
        orderIndex: orderIndex !== undefined ? parseInt(orderIndex, 10) : 0,
      },
    });
    return { success: true, message: 'تم إنشاء قسم المنتدى بنجاح.', data: cat };
  }

  async updateCategory(id: string, data: any) {
    const cat = await this.prisma.forumCategory.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.slug && { slug: data.slug.trim().toLowerCase() }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.icon && { icon: data.icon }),
        ...(data.orderIndex !== undefined && { orderIndex: parseInt(data.orderIndex, 10) }),
        ...(data.isActive !== undefined && { isActive: Boolean(data.isActive) }),
      },
    });
    return { success: true, message: 'تم تحديث القسم بنجاح.', data: cat };
  }

  // ── Posts / Topics ────────────────────────────────────────────────────────
  async getPosts(
    category?: string,
    search?: string,
    page = 1,
    limit = 10,
    sort = 'recent',
  ) {
    const p = Math.max(1, page);
    const l = Math.min(50, limit);
    const skip = (p - 1) * l;
    const s = search ? search.trim().toLowerCase() : '';

    const where: any = {
      status: 'APPROVED',
      deletedAt: null,
      ...(category && category !== 'all' && {
        OR: [{ categoryId: category }, { badge: category }],
      }),
      ...(s && {
        OR: [
          { title: { contains: s, mode: 'insensitive' } },
          { content: { contains: s, mode: 'insensitive' } },
          { authorName: { contains: s, mode: 'insensitive' } },
        ],
      }),
    };

    let orderBy: any = [{ isPinned: 'desc' }, { createdAt: 'desc' }];
    if (sort === 'popular') {
      orderBy = [{ isPinned: 'desc' }, { viewsCount: 'desc' }];
    } else if (sort === 'most_liked') {
      orderBy = [{ isPinned: 'desc' }, { likesCount: 'desc' }];
    }

    try {
      const [posts, total] = await Promise.all([
        this.prisma.forumPost.findMany({
          where,
          skip,
          take: l,
          orderBy,
          include: {
            category: { select: { id: true, name: true, slug: true, icon: true } },
            user: { select: { id: true, name: true, role: true } },
            _count: { select: { replies: { where: { deletedAt: null } } } },
          },
        }),
        this.prisma.forumPost.count({ where }),
      ]);

      return {
        success: true,
        data: posts.map((post) => ({
          ...post,
          repliesCount: post._count.replies,
        })),
        pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
      };
    } catch (_) {
      return {
        success: true,
        data: [],
        pagination: { page: p, limit: l, total: 0, totalPages: 0 },
      };
    }
  }

  async getPendingPosts(page = 1, limit = 20) {
    const p = Math.max(1, page);
    const l = Math.min(50, limit);
    const skip = (p - 1) * l;

    const [posts, total] = await Promise.all([
      this.prisma.forumPost.findMany({
        where: { status: 'PENDING', deletedAt: null },
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { name: true } },
          user: { select: { name: true, email: true, role: true } },
        },
      }),
      this.prisma.forumPost.count({ where: { status: 'PENDING', deletedAt: null } }),
    ]);

    return {
      success: true,
      data: posts,
      pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
    };
  }

  async createPost(user: any, data: any) {
    const { title, content, category, categoryId, authorName } = data;
    const finalAuthorName = user ? user.name : authorName || 'مستفيد مجهول';
    const isAutoApproved = user && ['ADMIN', 'MODERATOR', 'RAQI'].includes(user.role);

    const post = await this.prisma.forumPost.create({
      data: {
        title: title ? title.trim() : (content ? content.slice(0, 50) + '...' : 'بدون عنوان'),
        content: content.trim(),
        badge: category || 'استفسار شرعي',
        categoryId: categoryId || null,
        authorName: finalAuthorName.trim(),
        userId: user ? user.id : null,
        status: isAutoApproved ? 'APPROVED' : 'PENDING',
      },
      include: {
        category: true,
      },
    });

    return {
      success: true,
      message: isAutoApproved
        ? 'تم نشر الموضوع بنجاح.'
        : 'تم استلام سؤالك بنجاح، وسيظهر في المنتدى فور مراجعته واعتماده شرعياً.',
      post,
    };
  }

  async getPost(user: any, id: string) {
    const post = await this.prisma.forumPost.findUnique({
      where: { id },
      include: {
        category: true,
        user: { select: { id: true, name: true, role: true } },
        replies: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'asc' },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                raqiProfile: { select: { specialties: true, certifications: true } },
              },
            },
          },
        },
        _count: { select: { replies: { where: { deletedAt: null } } } },
      },
    });

    if (!post || post.deletedAt) {
      throw new NotFoundException('الموضوع غير موجود.');
    }

    const canViewUnapproved = user && ['ADMIN', 'MODERATOR', 'RAQI'].includes(user.role);
    if (post.status !== 'APPROVED' && !canViewUnapproved && (!user || post.userId !== user.id)) {
      throw new ForbiddenException('هذا الموضوع قيد المراجعة الشرعية من قِبل المشرفين.');
    }

    // Increment views
    this.prisma.forumPost
      .update({ where: { id }, data: { viewsCount: { increment: 1 } } })
      .catch(() => {});

    let hasLiked = false;
    if (user) {
      const like = await this.prisma.postLike.findUnique({
        where: { userId_postId: { userId: user.id, postId: id } },
      });
      hasLiked = !!like;
    }

    return {
      success: true,
      post: {
        ...post,
        hasLiked,
        repliesCount: post._count.replies,
      },
    };
  }

  async updatePost(user: any, id: string, data: any) {
    const post = await this.prisma.forumPost.findUnique({ where: { id } });
    if (!post || post.deletedAt) throw new NotFoundException('الموضوع غير موجود.');

    const isModerator = ['ADMIN', 'MODERATOR'].includes(user.role);
    if (!isModerator && post.userId !== user.id) {
      throw new ForbiddenException('لا يمكنك تعديل منشورات غيرك.');
    }
    if (post.isLocked && !isModerator) {
      throw new ForbiddenException('الموضوع مغلق ولا يمكن تعديله.');
    }

    const updated = await this.prisma.forumPost.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title.trim() }),
        ...(data.content && { content: data.content.trim() }),
        ...(data.category && { badge: data.category }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        isEdited: true,
        editedAt: new Date(),
      },
    });

    return { success: true, message: 'تم تحديث المنشور بنجاح.', post: updated };
  }

  async deletePost(user: any, id: string) {
    const post = await this.prisma.forumPost.findUnique({ where: { id } });
    if (!post || post.deletedAt) throw new NotFoundException('الموضوع غير موجود.');

    const isModerator = ['ADMIN', 'MODERATOR'].includes(user.role);
    if (!isModerator && post.userId !== user.id) {
      throw new ForbiddenException('لا يمكنك حذف منشورات غيرك.');
    }

    await this.prisma.forumPost.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    if (isModerator && post.userId !== user.id) {
      await this.logModeration(user.id, 'DELETE_POST', 'POST', id, 'حذف موضوع بواسطة الإدارة');
    }

    return { success: true, message: 'تم حذف الموضوع بنجاح.' };
  }

  async toggleLike(userId: string, postId: string) {
    const existing = await this.prisma.postLike.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await this.prisma.$transaction([
        this.prisma.postLike.delete({ where: { userId_postId: { userId, postId } } }),
        this.prisma.forumPost.update({
          where: { id: postId },
          data: { likesCount: { decrement: 1 } },
        }),
      ]);
      return { success: true, liked: false, message: 'تم إلغاء الإعجاب.' };
    } else {
      await this.prisma.$transaction([
        this.prisma.postLike.create({ data: { userId, postId } }),
        this.prisma.forumPost.update({
          where: { id: postId },
          data: { likesCount: { increment: 1 } },
        }),
      ]);
      return { success: true, liked: true, message: 'تم تسجيل إعجابك بالموضوع.' };
    }
  }

  async togglePin(moderatorId: string, postId: string) {
    const post = await this.prisma.forumPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('الموضوع غير موجود.');

    const updated = await this.prisma.forumPost.update({
      where: { id: postId },
      data: { isPinned: !post.isPinned },
    });

    await this.logModeration(
      moderatorId,
      updated.isPinned ? 'PIN_POST' : 'UNPIN_POST',
      'POST',
      postId,
    );

    return {
      success: true,
      message: updated.isPinned ? 'تم تثبيت الموضوع في أعلى المنتدى.' : 'تم إلغاء تثبيت الموضوع.',
      isPinned: updated.isPinned,
    };
  }

  async toggleLock(moderatorId: string, postId: string) {
    const post = await this.prisma.forumPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('الموضوع غير موجود.');

    const updated = await this.prisma.forumPost.update({
      where: { id: postId },
      data: { isLocked: !post.isLocked },
    });

    await this.logModeration(
      moderatorId,
      updated.isLocked ? 'LOCK_POST' : 'UNLOCK_POST',
      'POST',
      postId,
    );

    return {
      success: true,
      message: updated.isLocked ? 'تم إغلاق الموضوع ومنع الردود الجديدة.' : 'تم فتح الموضوع للردود.',
      isLocked: updated.isLocked,
    };
  }

  async moderatePost(moderatorId: string, postId: string, status: string, moderatorNote?: string) {
    const validStatuses = ['PENDING', 'APPROVED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException('الحالة غير صحيحة.');
    }

    const updated = await this.prisma.forumPost.update({
      where: { id: postId },
      data: {
        status: status as any,
        ...(moderatorNote !== undefined && { moderatorNote }),
      },
    });

    await this.logModeration(moderatorId, `SET_STATUS_${status}`, 'POST', postId, moderatorNote);

    return {
      success: true,
      message: `تم تحديث حالة المنشور إلى ${status}.`,
      post: updated,
    };
  }

  async setOfficialReply(raqiId: string, postId: string, officialReply: string) {
    const updated = await this.prisma.forumPost.update({
      where: { id: postId },
      data: { officialReply },
    });

    await this.logModeration(raqiId, 'SET_OFFICIAL_REPLY', 'POST', postId);

    return {
      success: true,
      message: 'تم اعتماد الرد الشرعي الرسمي وتثبيته في رأس الموضوع.',
      post: updated,
    };
  }

  // ── Replies ───────────────────────────────────────────────────────────────
  async addReply(user: any, postId: string, data: any) {
    const post = await this.prisma.forumPost.findUnique({ where: { id: postId } });
    if (!post || post.deletedAt) throw new NotFoundException('الموضوع غير موجود.');
    if (post.isLocked) throw new ForbiddenException('الموضوع مغلق ولا يقبل ردوداً جديدة.');

    const isOfficial = ['RAQI', 'ADMIN'].includes(user.role);

    const reply = await this.prisma.forumReply.create({
      data: {
        postId,
        userId: user.id,
        content: data.content.trim(),
        isOfficial,
      },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });

    return {
      success: true,
      message: 'تمت إضافة ردك بنجاح.',
      reply,
    };
  }

  async updateReply(user: any, replyId: string, data: any) {
    const reply = await this.prisma.forumReply.findUnique({ where: { id: replyId } });
    if (!reply || reply.deletedAt) throw new NotFoundException('الرد غير موجود.');

    const isModerator = ['ADMIN', 'MODERATOR'].includes(user.role);
    if (!isModerator && reply.userId !== user.id) {
      throw new ForbiddenException('لا يمكنك تعديل ردود غيرك.');
    }

    const updated = await this.prisma.forumReply.update({
      where: { id: replyId },
      data: {
        content: data.content.trim(),
        isEdited: true,
        editedAt: new Date(),
      },
    });

    return { success: true, message: 'تم تحديث الرد بنجاح.', reply: updated };
  }

  async deleteReply(user: any, replyId: string) {
    const reply = await this.prisma.forumReply.findUnique({ where: { id: replyId } });
    if (!reply || reply.deletedAt) throw new NotFoundException('الرد غير موجود.');

    const isModerator = ['ADMIN', 'MODERATOR'].includes(user.role);
    if (!isModerator && reply.userId !== user.id) {
      throw new ForbiddenException('لا يمكنك حذف ردود غيرك.');
    }

    await this.prisma.forumReply.update({
      where: { id: replyId },
      data: { deletedAt: new Date() },
    });

    return { success: true, message: 'تم حذف الرد بنجاح.' };
  }

  // ── Reports ───────────────────────────────────────────────────────────────
  async createReport(user: any, data: any) {
    const { postId, replyId, reason, details } = data;
    const report = await this.prisma.forumReport.create({
      data: {
        reporterId: user.id,
        postId: postId || null,
        replyId: replyId || null,
        reason,
        details: details || null,
        status: 'PENDING',
      },
    });
    return { success: true, message: 'تم استلام بلاغك وسيقوم المشرفون بالتعامل معه.', report };
  }

  async getReports(status?: string, page = 1, limit = 20) {
    const p = Math.max(1, page);
    const l = Math.min(50, limit);
    const skip = (p - 1) * l;
    const where: any = status ? { status: status as any } : {};

    const [reports, total] = await Promise.all([
      this.prisma.forumReport.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: { select: { id: true, name: true, email: true } },
          post: { select: { id: true, title: true, content: true } },
          reply: { select: { id: true, content: true } },
        },
      }),
      this.prisma.forumReport.count({ where }),
    ]);

    return {
      success: true,
      data: reports,
      pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
    };
  }

  async resolveReport(moderatorId: string, reportId: string, status: string, resolutionNote?: string) {
    const updated = await this.prisma.forumReport.update({
      where: { id: reportId },
      data: {
        status: status as any,
        resolutionNote: resolutionNote || null,
        resolvedById: moderatorId,
      },
    });

    await this.logModeration(moderatorId, 'RESOLVE_REPORT', 'REPORT', reportId, resolutionNote);

    return { success: true, message: 'تم تحديث حالة البلاغ بنجاح.', report: updated };
  }

  // ── Moderation Logs & User Activity ───────────────────────────────────────
  async getModerationLogs(page = 1, limit = 20) {
    const p = Math.max(1, page);
    const l = Math.min(50, limit);
    const skip = (p - 1) * l;

    const [logs, total] = await Promise.all([
      this.prisma.moderationLog.findMany({
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: {
          moderator: { select: { id: true, name: true, role: true } },
        },
      }),
      this.prisma.moderationLog.count(),
    ]);

    return {
      success: true,
      data: logs,
      pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
    };
  }

  async getUserActivity(userId: string) {
    const [posts, replies, totalLikesReceived] = await Promise.all([
      this.prisma.forumPost.findMany({
        where: { userId, deletedAt: null },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.forumReply.findMany({
        where: { userId, deletedAt: null },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.postLike.count({
        where: { post: { userId } },
      }),
    ]);

    return {
      success: true,
      activity: {
        posts,
        replies,
        totalLikesReceived,
      },
    };
  }
}
