import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SERVICE_DURATIONS: Record<string, number> = {
  'جلسة رقية فردية مباشرة': 45,
  'رقية الأطفال والتحصين المنزلي': 45,
  'استشارة تشخيصية وتوجيه': 30,
  'رقية مسجلة مخصصة': 20,
};

const DEFAULT_DURATION = 45;
const SLOT_START_HOUR = 8;
const SLOT_END_HOUR = 22;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getRaqis() {
    try {
      const raqis = await this.prisma.raqiProfile.findMany({
        where: { isAvailable: true, user: { isActive: true } },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      return {
        success: true,
        data: raqis.map((r) => ({
          id: r.id,
          userId: r.userId,
          name: r.user.name,
          bio: r.bio,
          certifications: r.certifications,
          specialties: r.specialties,
          sessionPrice: r.sessionPrice,
        })),
      };
    } catch (_) {
      return {
        success: true,
        data: [],
      };
    }
  }

  async getAvailableSlots(raqiId: string, date: string, serviceType?: string) {
    if (!raqiId || !date) {
      throw new BadRequestException('يجب تحديد raqiId والتاريخ (date).');
    }

    const day = new Date(date);
    if (isNaN(day.getTime())) {
      throw new BadRequestException('تنسيق التاريخ غير صحيح. استخدم YYYY-MM-DD.');
    }

    const duration = (serviceType && SERVICE_DURATIONS[serviceType]) || DEFAULT_DURATION;
    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');

    const existingBookings = await this.prisma.booking.findMany({
      where: {
        raqiId,
        startTime: { gte: startOfDay, lte: endOfDay },
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      select: { startTime: true, endTime: true },
    });

    const allSlots = [];
    const slotDate = new Date(date + 'T00:00:00.000Z');

    for (let h = SLOT_START_HOUR; h < SLOT_END_HOUR; h++) {
      for (let m = 0; m < 60; m += duration) {
        const slotStart = new Date(slotDate);
        slotStart.setUTCHours(h, m, 0, 0);

        const slotEnd = new Date(slotStart);
        slotEnd.setUTCMinutes(slotEnd.getUTCMinutes() + duration);

        if (slotEnd.getUTCHours() > SLOT_END_HOUR) break;
        allSlots.push({ startTime: slotStart, endTime: slotEnd });
      }
    }

    const available = allSlots.filter(
      (slot) =>
        !existingBookings.some(
          (b) => slot.startTime < b.endTime && slot.endTime > b.startTime,
        ),
    );

    return {
      success: true,
      raqiId,
      date,
      duration,
      slots: available.map((s) => ({
        startTime: s.startTime.toISOString(),
        endTime: s.endTime.toISOString(),
        label: `${String(s.startTime.getUTCHours()).padStart(2, '0')}:${String(
          s.startTime.getUTCMinutes(),
        ).padStart(2, '0')}`,
      })),
    };
  }

  async createBooking(
    userId: string,
    data: {
      raqiId: string;
      serviceType: string;
      startTime: string;
      notes?: string;
      whatsapp?: string;
    },
  ) {
    const { raqiId, serviceType, startTime, notes, whatsapp } = data;

    if (whatsapp) {
      await this.prisma.user
        .update({
          where: { id: userId },
          data: { phone: whatsapp.trim() },
        })
        .catch((err) => console.warn('[Bookings] Failed to update user phone:', err.message));
    }

    const duration = (serviceType && SERVICE_DURATIONS[serviceType]) || DEFAULT_DURATION;
    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60 * 1000);

    const raqi = await this.prisma.raqiProfile.findUnique({ where: { id: raqiId } });
    if (!raqi) throw new NotFoundException('الراقي المحدد غير موجود.');
    if (!raqi.isAvailable) {
      throw new ConflictException('هذا الراقي غير متاح حالياً للحجز. يرجى اختيار راقٍ آخر.');
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        raqiId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        AND: [{ startTime: { lt: end } }, { endTime: { gt: start } }],
      },
    });

    if (conflict) {
      throw new ConflictException({
        success: false,
        message: 'هذا الموعد محجوز بالفعل. يرجى اختيار وقت آخر.',
        conflict: {
          startTime: conflict.startTime,
          endTime: conflict.endTime,
        },
      });
    }

    const bookingNotes = whatsapp
      ? notes
        ? `[واتساب: ${whatsapp.trim()}] - ${notes.trim()}`
        : `[واتساب: ${whatsapp.trim()}]`
      : notes || null;

    try {
      const booking = await this.prisma.booking.create({
        data: {
          userId,
          raqiId,
          serviceType,
          startTime: start,
          endTime: end,
          notes: bookingNotes,
          status: 'PENDING',
        },
        include: {
          raqi: { include: { user: { select: { name: true, email: true } } } },
        },
      });

      return {
        success: true,
        message: 'تم إرسال طلب الحجز بنجاح. سيتواصل معك الراقي لتأكيد الرابط الآمن.',
        booking,
      };
    } catch (err: any) {
      if (err.code === 'P2002') {
        throw new ConflictException('هذا الموعد محجوز بالفعل. يرجى اختيار وقت آخر.');
      }
      throw err;
    }
  }

  async getMyBookings(userId: string, page = 1, limit = 10, status?: string) {
    const p = Math.max(1, page);
    const l = Math.min(50, limit);
    const skip = (p - 1) * l;

    const where: any = {
      userId,
      ...(status && { status: status as any }),
    };

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        skip,
        take: l,
        orderBy: { startTime: 'desc' },
        include: {
          raqi: {
            include: { user: { select: { name: true } } },
          },
        },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      success: true,
      data: bookings,
      pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
    };
  }

  async getAllBookings(user: any, page = 1, limit = 20, status?: string) {
    const p = Math.max(1, page);
    const l = Math.min(100, limit);
    const skip = (p - 1) * l;

    const where: any = {};
    if (user.role === 'RAQI') {
      const profile = await this.prisma.raqiProfile.findUnique({ where: { userId: user.id } });
      if (!profile) throw new NotFoundException('ملف الراقي غير موجود.');
      where.raqiId = profile.id;
    }
    if (status) where.status = status as any;

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        skip,
        take: l,
        orderBy: { startTime: 'asc' },
        include: {
          user: { select: { name: true, email: true, phone: true } },
          raqi: { include: { user: { select: { name: true } } } },
        },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      success: true,
      data: bookings,
      pagination: { page: p, limit: l, total, totalPages: Math.ceil(total / l) },
    };
  }

  async getBooking(user: any, id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        raqi: { include: { user: { select: { name: true, email: true } } } },
      },
    });

    if (!booking) throw new NotFoundException('الحجز غير موجود.');

    if (user.role === 'USER' && booking.userId !== user.id) {
      throw new ForbiddenException('ليس لديك صلاحية عرض هذا الحجز.');
    }

    return { success: true, booking };
  }

  async cancelBooking(user: any, id: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('الحجز غير موجود.');

    if (user.role === 'USER' && booking.userId !== user.id) {
      throw new ForbiddenException('ليس لديك صلاحية إلغاء هذا الحجز.');
    }

    if (booking.status === 'CANCELLED') {
      throw new ConflictException('هذا الحجز ملغى بالفعل.');
    }
    if (booking.status === 'COMPLETED') {
      throw new ConflictException('لا يمكن إلغاء جلسة منتهية.');
    }

    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    return { success: true, message: 'تم إلغاء الحجز بنجاح.', booking: updated };
  }

  async updateBookingStatus(id: string, status: string, sessionLink?: string) {
    const validStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`الحالة غير صالحة. القيم المتاحة: ${validStatuses.join(', ')}`);
    }

    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('الحجز غير موجود.');

    const updated = await this.prisma.booking.update({
      where: { id },
      data: {
        status: status as any,
        ...(sessionLink && { sessionLink }),
      },
      include: {
        user: { select: { name: true, email: true } },
        raqi: { include: { user: { select: { name: true } } } },
      },
    });

    const statusMessages: Record<string, string> = {
      CONFIRMED: 'تم تأكيد الحجز وإرسال الرابط.',
      CANCELLED: 'تم إلغاء الحجز.',
      COMPLETED: 'تم إتمام الجلسة بنجاح.',
      PENDING: 'تم تحديث حالة الحجز.',
    };

    return { success: true, message: statusMessages[status], booking: updated };
  }

  async deleteRaqi(id: string) {
    const raqi = await this.prisma.raqiProfile.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true } } },
    });

    if (!raqi) throw new NotFoundException('الراقي غير موجود.');

    await this.prisma.$transaction([
      this.prisma.raqiProfile.delete({ where: { id } }),
      this.prisma.user.update({
        where: { id: raqi.userId },
        data: { role: 'USER' },
      }),
    ]);

    return {
      success: true,
      message: `تم حذف الراقي "${raqi.user.name}" وإزالة صلاحياته بنجاح.`,
    };
  }
}
