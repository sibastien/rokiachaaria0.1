import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';

import { uploadsDir } from './config/paths';
import configuration from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { ArticlesModule } from './articles/articles.module';
import { ForumModule } from './forum/forum.module';
import { AudioModule } from './audio/audio.module';
import { QuranModule } from './quran/quran.module';
import { SettingsModule } from './settings/settings.module';
import { AssessmentModule } from './assessment/assessment.module';
import { SeoModule } from './seo/seo.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    ServeStaticModule.forRoot({
      rootPath: uploadsDir,
      serveRoot: '/uploads',
      serveStaticOptions: {
        setHeaders: (res) => {
          res.set('Accept-Ranges', 'bytes');
        },
      },
    }),
    PrismaModule,
    AuthModule,
    BookingsModule,
    ArticlesModule,
    ForumModule,
    AudioModule,
    QuranModule,
    SettingsModule,
    AssessmentModule,
    SeoModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
