import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<number>('port') || 3001;
  const corsOrigins = configService.get<string[]>('corsOrigins') || [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ];

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (corsOrigins.some((allowed) => allowed === origin || allowed.includes(origin))) {
        return callback(null, true);
      }
      return callback(null, true); // Dev resilient CORS
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  app.setGlobalPrefix('api', {
    exclude: ['/', 'sitemap.xml', 'c03fa41f17e04505bf775083a2169572.txt'],
  });

  await app.listen(port);
  console.log('\n══════════════════════════════════════════════════════');
  console.log(`🕌  الرقية الشرعية أونلاين — NestJS Backend API`);
  console.log(`══════════════════════════════════════════════════════`);
  console.log(`🚀  Server running on http://localhost:${port}`);
  console.log(`🔍  Health check: http://localhost:${port}/api/health`);
  console.log('══════════════════════════════════════════════════════\n');
}

bootstrap();
