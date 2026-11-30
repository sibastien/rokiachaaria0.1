import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    try {
      await this.$connect();
      console.log('✅ [PrismaService] Database connected successfully');
    } catch (err: any) {
      console.warn('⚠️ [PrismaService] Database connection failed:', err.message);
      console.warn('   The server will start, but database operations require a working PostgreSQL instance.');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
