import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { audioUploadDir } from '../config/paths';

if (!fs.existsSync(audioUploadDir)) {
  fs.mkdirSync(audioUploadDir, { recursive: true });
}

@Injectable()
export class AudioService {
  constructor(private readonly prisma: PrismaService) {}

  async getAudioTracks() {
    try {
      const tracks = await this.prisma.audioTrack.findMany({
        orderBy: { orderIndex: 'asc' },
      });
      return { success: true, data: tracks };
    } catch (_) {
      return { success: true, data: [], fallback: true };
    }
  }

  async createAudioTrack(body: any, file?: Express.Multer.File) {
    const { title, reciter, duration, category, src } = body;
    if (!title || !reciter) {
      throw new BadRequestException('عنوان المقطع واسم القارئ مطلوبان.');
    }

    let finalSrc = src ? src.trim() : null;
    if (file) {
      finalSrc = `/uploads/audio/${file.filename}`;
    }

    const count = await this.prisma.audioTrack.count().catch(() => 0);

    const track = await this.prisma.audioTrack.create({
      data: {
        title: title.trim(),
        reciter: reciter.trim(),
        duration: duration ? duration.trim() : '05:00',
        category: category ? category.trim() : 'شاملة',
        src: finalSrc,
        orderIndex: count,
      },
    });

    return {
      success: true,
      message: 'تمت إضافة المقطع الصوتي بنجاح.',
      data: track,
    };
  }

  async updateAudioTrack(id: string, body: any, file?: Express.Multer.File) {
    const { title, reciter, duration, category, src, orderIndex } = body;

    const track = await this.prisma.audioTrack.findUnique({ where: { id } });
    if (!track) throw new NotFoundException('المقطع الصوتي غير موجود.');

    let finalSrc = src !== undefined ? (src ? src.trim() : null) : undefined;
    if (file) {
      finalSrc = `/uploads/audio/${file.filename}`;
      if (track.src && track.src.startsWith('/uploads/audio/')) {
        const oldFilename = track.src.replace('/uploads/audio/', '');
        const oldFilePath = path.join(audioUploadDir, oldFilename);
        if (fs.existsSync(oldFilePath)) {
          fs.unlink(oldFilePath, () => {});
        }
      }
    }

    const updated = await this.prisma.audioTrack.update({
      where: { id },
      data: {
        ...(title && { title: title.trim() }),
        ...(reciter && { reciter: reciter.trim() }),
        ...(duration !== undefined && { duration: duration.trim() }),
        ...(category !== undefined && { category: category.trim() }),
        ...(finalSrc !== undefined && { src: finalSrc }),
        ...(orderIndex !== undefined && { orderIndex: parseInt(orderIndex, 10) }),
      },
    });

    return {
      success: true,
      message: 'تم تحديث المقطع الصوتي بنجاح.',
      data: updated,
    };
  }

  async deleteAudioTrack(id: string) {
    let track = await this.prisma.audioTrack.findUnique({ where: { id } }).catch(() => null);

    if (!track && !isNaN(Number(id))) {
      track = await this.prisma.audioTrack.findFirst({
        where: { orderIndex: parseInt(id, 10) - 1 },
      });
    }

    if (!track) {
      return { success: true, message: 'تم حذف المقطع الصوتي بنجاح.' };
    }

    if (track.src && track.src.startsWith('/uploads/audio/')) {
      const filename = track.src.replace('/uploads/audio/', '');
      const filePath = path.join(audioUploadDir, filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, () => {});
      }
    }

    await this.prisma.audioTrack.delete({ where: { id: track.id } });

    return {
      success: true,
      message: 'تم حذف المقطع الصوتي بنجاح من قاعدة البيانات.',
    };
  }
}
