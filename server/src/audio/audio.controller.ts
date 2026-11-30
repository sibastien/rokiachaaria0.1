import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import { AudioService } from './audio.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { audioUploadDir } from '../config/paths';

const audioStorage = diskStorage({
  destination: (req, file, cb) => {
    cb(null, audioUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `audio-${uniqueSuffix}${ext}`);
  },
});

const audioFilter = (req: any, file: any, cb: any) => {
  const allowedExts = ['.mp3', '.m4a', '.wav', '.ogg', '.aac', '.webm'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext) || file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new BadRequestException('نوع الملف غير مدعوم. يقبل ملفات الصوت فقط: mp3, m4a, wav, ogg, aac'), false);
  }
};

@Controller('audio')
export class AudioController {
  constructor(private readonly audioService: AudioService) {}

  @Get()
  getAudioTracks() {
    return this.audioService.getAudioTracks();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: audioStorage,
      fileFilter: audioFilter,
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
  )
  uploadAudioFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('يرجى تحديد ملف صوتي لرفعه.');
    }
    return {
      success: true,
      message: 'تم رفع الملف الصوتي بنجاح.',
      data: {
        url: `/uploads/audio/${file.filename}`,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
      },
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: audioStorage,
      fileFilter: audioFilter,
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
  )
  createAudioTrack(
    @Body() body: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.audioService.createAudioTrack(body, file);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put(':id')
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: audioStorage,
      fileFilter: audioFilter,
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
  )
  updateAudioTrack(
    @Param('id') id: string,
    @Body() body: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.audioService.updateAudioTrack(id, body, file);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  deleteAudioTrack(@Param('id') id: string) {
    return this.audioService.deleteAudioTrack(id);
  }
}
