import { Controller, Get, Param, Query, NotFoundException } from '@nestjs/common';
import { QuranService } from './quran.service';

@Controller('quran')
export class QuranController {
  constructor(private readonly quranService: QuranService) {}

  @Get('ruqyah')
  async getRuqyahVerses() {
    const verses = await this.quranService.getRuqyahVerses();
    return {
      success: true,
      data: verses,
      count: verses.length,
      source: '@quranjs/api + Quran.com',
    };
  }

  @Get('chapters')
  async getChapters(@Query('language') language?: string) {
    const chapters = await this.quranService.getChapters(language || 'ar');
    return {
      success: true,
      data: chapters,
      count: chapters.length,
    };
  }

  @Get('reciters')
  async getReciters() {
    const reciters = await this.quranService.getReciters();
    return {
      success: true,
      data: reciters,
      count: reciters.length,
    };
  }

  @Get('audio')
  async getChapterAudio(
    @Query('chapter') chapter: string,
    @Query('reciter') reciter?: string,
  ) {
    const audioData = await this.quranService.getChapterAudio(chapter, reciter || 7);
    return {
      success: true,
      data: audioData,
    };
  }

  @Get('verse/:key')
  async getVerse(@Param('key') key: string) {
    const verse = await this.quranService.getVerse(key);
    if (!verse) {
      throw new NotFoundException('تعذر العثور على الآية المطلوبة.');
    }
    return {
      success: true,
      data: verse,
    };
  }
}
