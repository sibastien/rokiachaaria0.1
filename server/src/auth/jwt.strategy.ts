import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwtSecret') || 'dev_secret_key_1234567890',
    });
  }

  async validate(payload: any) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, role: true, name: true, isActive: true },
      });

      if (user) {
        if (!user.isActive) {
          throw new UnauthorizedException('تم تعليق هذا الحساب. يرجى التواصل مع الإدارة.');
        }
        return user;
      }
    } catch (err: any) {
      if (err instanceof UnauthorizedException) throw err;
      // Database offline fallback: use verified JWT payload
      if (payload.sub && payload.role) {
        return {
          id: payload.sub,
          email: payload.email || 'admin@roqiaonline.com',
          role: payload.role,
          name: payload.name || 'Admin',
          isActive: true,
        };
      }
    }

    throw new UnauthorizedException('حساب المستخدم غير موجود أو تم حذفه.');
  }
}
