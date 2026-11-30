import { Controller, Get, Header, Res } from '@nestjs/common';
import { Response } from 'express';
import { SeoService } from './seo/seo.service';

@Controller()
export class AppController {
  constructor(private readonly seoService: SeoService) {}

  @Get()
  getRoot() {
    return {
      success: true,
      name: 'Ruqyah Online Backend API (NestJS)',
      version: '1.0.0',
      status: 'active',
    };
  }

  @Get('health')
  getHealth() {
    return {
      success: true,
      status: 'ok',
      service: 'الرقية الشرعية أونلاين — API',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };
  }

  @Get('sitemap.xml')
  @Header('Content-Type', 'application/xml; charset=utf-8')
  async getRootSitemap(@Res() res: Response) {
    const xml = await this.seoService.generateSitemapXml();
    return res.send(xml);
  }

  @Get('c03fa41f17e04505bf775083a2169572.txt')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  getIndexNowKey(@Res() res: Response) {
    return res.send(this.seoService.getIndexNowKey());
  }
}
