import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { Request } from 'express';

// Custom extractor that checks both header and query param
const extractJwtFromHeaderOrQuery = (req: Request): string | null => {
  // First try to get from Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Then try to get from query param (for SSE endpoints)
  const tokenFromQuery = req.query?.token as string;
  if (tokenFromQuery) {
    return tokenFromQuery;
  }

  return null;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private prismaService: PrismaService,
  ) {
    super({
      jwtFromRequest: extractJwtFromHeaderOrQuery,
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret'),
    });
  }

  async validate(payload: any) {
    // For Google OAuth, payload.sub is a string (googleId). For standard login, it might be BigInt string (id).
    // We need to handle both cases efficiently.
    let user;

    // First try finding by googleId (string) if the ID looks like a Google ID (long string of digits)
    if (typeof payload.sub === 'string' && payload.sub.length > 15) {
      user = await this.prismaService.user.findFirst({
        where: { googleId: payload.sub },
        select: {
          id: true,
          companyId: true,
          googleEmail: true,
          fullName: true,
          phone: true,
          role: true,
          isActive: true,
        },
      });
    }

    // If not found by googleId, try finding by PK (BigInt)
    if (!user) {
      try {
        user = await this.prismaService.user.findUnique({
          where: { id: BigInt(payload.sub) },
          select: {
            id: true,
            companyId: true,
            googleEmail: true,
            fullName: true,
            phone: true,
            role: true,
            isActive: true,
          },
        });
      } catch (e) {
        // If conversion to BigInt fails, allow it to be undefined
      }
    }

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return {
      userId: user.id.toString(),
      companyId: user.companyId?.toString(),
      googleEmail: user.googleEmail,
      fullName: user.fullName,
      role: user.role,
    };
  }
}
