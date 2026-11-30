import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Res,
  Header,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { SeoService } from './seo.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('seo')
export class SeoController {
  constructor(private readonly seoService: SeoService) {}

  @Get('sitemap.xml')
  @Header('Content-Type', 'application/xml; charset=utf-8')
  async getSitemap(@Res() res: Response) {
    const xml = await this.seoService.generateSitemapXml();
    return res.send(xml);
  }

  @Get('indexnow-key.txt')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  getIndexNowKey(@Res() res: Response) {
    return res.send(this.seoService.getIndexNowKey());
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('dashboard')
  getDashboardStats() {
    return this.seoService.getDashboardStats();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('pages')
  listPageMeta() {
    return this.seoService.listPageMeta();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('pages/:pageKey')
  getPageMeta(@Param('pageKey') pageKey: string) {
    return this.seoService.getPageMeta(pageKey);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('pages/:pageKey')
  savePageMeta(@Param('pageKey') pageKey: string, @Body() body: any) {
    return this.seoService.savePageMeta(pageKey, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('redirects')
  listRedirects() {
    return this.seoService.listRedirects();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('redirects')
  createRedirect(@Body() body: any) {
    return this.seoService.createRedirect(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch('redirects/:id')
  toggleRedirect(@Param('id') id: string) {
    return this.seoService.toggleRedirect(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete('redirects/:id')
  deleteRedirect(@Param('id') id: string) {
    return this.seoService.deleteRedirect(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('sitemap/status')
  getSitemapStatus() {
    return this.seoService.getSitemapStatus();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('sitemap/regenerate')
  async regenerateSitemap() {
    await this.seoService.generateSitemapXml();
    return { success: true, message: 'تم تحديث خريطة الموقع بنجاح.' };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('robots')
  getRobots() {
    return this.seoService.getRobots();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('robots')
  saveRobots(@Body('content') content: string) {
    return this.seoService.saveRobots(content || '');
  }
}
