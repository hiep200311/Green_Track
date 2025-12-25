import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto, GoogleAuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  // async register(registerDto: RegisterDto) {
  //   const existingUser = await this.prismaService.user.findUnique({
  //     where: { googlegoogleEmail: registerDto.googleEmail },
  //   });

  //   if (existingUser) {
  //     throw new ConflictException('googleEmail already exists');
  //   }

  //   const hashedPassword = await bcrypt.hash(registerDto.password, 10);

  //   let companyId = registerDto.companyId;

  //   // Auto-create company if companyId not provided
  //   if (!companyId && registerDto.companyName) {
  //     const newCompany = await this.prismaService.company.create({
  //       data: {
  //         name: registerDto.companyName,
  //         // Other fields will be updated later by user
  //       },
  //     });
  //     companyId = newCompany.id;

  //     // Initialize default emission categories
  //     await this.initializeEmissionCategories(companyId);
  //   } else if (!companyId) {
  //     // If no companyId and no companyName, create a placeholder company
  //     const newCompany = await this.prismaService.company.create({
  //       data: {
  //         name: `Company_${Date.now()}`, // Temporary name
  //       },
  //     });
  //     companyId = newCompany.id;

  //     // Initialize default emission categories
  //     await this.initializeEmissionCategories(companyId);
  //   }

  //   const user = await this.prismaService.user.create({
  //     data: {
  //       googleEmail: registerDto.googlegoogleEmail,
  //       passwordHash: hashedPassword,
  //       fullName: registerDto.fullName,
  //       phone: registerDto.phone,
  //       companyId: companyId,
  //       role: 'COMPANY_ADMIN',
  //       isActive: true,
  //     },
  //   });

  //   const tokens = await this.generateTokens(user.id.toString(), user.googleEmail, user.role);

  //   return {
  //     ...tokens,
  //     user: {
  //       id: user.id.toString(),
  //       companyId: user.companyId?.toString(),
  //       googleEmail: user.googleEmail,
  //       fullName: user.fullName,
  //       phone: user.phone,
  //       role: user.role,
  //       isActive: user.isActive,
  //       lastLogin: user.lastLogin,
  //       createdAt: user.createdAt,
  //       updatedAt: user.updatedAt,
  //     },
  //   };
  // }

  async login(loginDto: LoginDto) {
    const user = await this.prismaService.user.findFirst({
      where: { googleEmail: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Thông tin đăng nhập không chính xác');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Tài khoản đã bị khóa');
    }

    if (!user.password) {
      throw new UnauthorizedException('Tài khoản này đăng nhập bằng Google');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Thông tin đăng nhập không chính xác');
    }

    // Update last login
    await this.prismaService.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const tokens = await this.generateTokens(
      user.id.toString(),
      user.googleEmail,
      user.role,
    );

    return {
      ...tokens,
      user: {
        id: user.id.toString(),
        companyId: user.companyId?.toString(),
        googleEmail: user.googleEmail,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  async loginWithGoogle(user: any) {
    const payload = {
      sub: user.googleId,
      email: user.email,
    };

    // Generate both tokens
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get('jwt.expiresIn') || '7d',
      } as JwtSignOptions),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get('jwt.refreshExpiresIn') || '30d',
      } as JwtSignOptions),
    ]);

    return {
      accessToken,
      refreshToken,
      user,
    };
  }

  async googleLogin(googleAuthDto: GoogleAuthDto) {
    // Find user by googleId or googleEmail
    let user = await this.prismaService.user.findFirst({
      where: {
        OR: [
          { googleId: googleAuthDto.googleId },
          { googleEmail: googleAuthDto.email },
        ],
      },
      include: { company: true },
    });

    if (!user) {
      // New OAuth user - create company first
      const company = await this.prismaService.company.create({
        data: {
          name: `Company_${Date.now()}`,
        },
      });

      // Initialize emission categories for the new company
      await this.initializeEmissionCategories(company.id);

      // Create user with Google OAuth info
      user = await this.prismaService.user.create({
        data: {
          googleId: googleAuthDto.googleId,
          googleEmail: googleAuthDto.email,
          fullName: googleAuthDto.fullName || 'User',
          picture: googleAuthDto.picture,
          companyId: company.id,
          role: 'COMPANY_ADMIN',
          isActive: true,
          phone: '',
        },
        include: { company: true },
      });
    } else if (!user.googleId) {
      // Existing googleEmail user, link with Google account
      user = await this.prismaService.user.update({
        where: { id: user.id },
        data: {
          googleId: googleAuthDto.googleId,
          googleEmail: googleAuthDto.email,
          picture: googleAuthDto.picture,
          lastLogin: new Date(),
        },
        include: { company: true },
      });
    } else {
      // Returning OAuth user, just update lastLogin
      await this.prismaService.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });
    }

    const tokens = await this.generateTokens(
      user.id.toString(),
      user.googleEmail,
      user.role,
    );

    return {
      ...tokens,
      user: {
        id: user.id.toString(),
        companyId: user.companyId?.toString(),
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        avatar: user.picture,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  async validateUser(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        companyId: true,
        googleEmail: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLogin: true,
        picture: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id.toString(),
      companyId: user.companyId?.toString(),
      googleEmail: user.googleEmail,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      avatar: user.picture,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async getOnboardingStatus(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: BigInt(userId) },
      include: {
        company: {
          include: {
            facilities: {
              select: {
                id: true,
              },
              take: 1,
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Check if company information is complete
    const hasCompanyInfo =
      user.company &&
      user.company.name &&
      user.company.name !== `Company_${user.companyId}` && // Not placeholder name
      !user.company.name.startsWith('Company_') && // Not auto-generated
      user.company.sector &&
      user.company.address;

    // Check if at least one facility exists
    const hasFacility =
      user.company?.facilities && user.company.facilities.length > 0;

    const isComplete = hasCompanyInfo && hasFacility;

    return {
      hasCompanyInfo,
      hasFacility,
      isComplete,
      companyId: user.companyId?.toString(),
      companyName: user.company?.name,
    };
  }

  async updateProfile(
    userId: string,
    data: {
      fullName?: string;
      phone?: string;
      avatar?: string;
      googleEmail?: string;
    },
  ) {
    const user = await this.prismaService.user.update({
      where: { id: BigInt(userId) },
      data: {
        fullName: data.fullName,
        phone: data.phone,
        googleEmail: data.googleEmail,
        picture: data.avatar,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        companyId: true,
        googleEmail: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLogin: true,
        picture: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      id: user.id.toString(),
      companyId: user.companyId?.toString(),
      googleEmail: user.googleEmail,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      avatar: user.picture,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async changePassword(userId: string, dto: any) {
    const user = await this.prismaService.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.password) {
      throw new ConflictException(
        'User does not have a password set (External Auth)',
      );
    }

    const isPasswordValid = await bcrypt.compare(
      dto.currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Mật khẩu hiện tại không đúng');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    await this.prismaService.user.update({
      where: { id: BigInt(userId) },
      data: {
        password: hashedPassword,
        updatedAt: new Date(),
      },
    });

    return { message: 'Password changed successfully' };
  }

  private async initializeEmissionCategories(companyId: bigint) {
    const defaultCategories = [
      { categoryCode: 'S1_STATIONARY', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_MOBILE', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_FUGITIVE', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_WASTEWATER', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S2_ELECTRICITY', scope: 'SCOPE2', isEnabled: true },
      { categoryCode: null as string | null, scope: 'SCOPE3', isEnabled: true },
    ];

    // Create all categories including SCOPE3
    await this.prismaService.companyEmissionCategory.createMany({
      data: defaultCategories.map((cat) => ({
        companyId,
        ...cat,
      })),
      skipDuplicates: true,
    });
  }

  private async generateTokens(
    userId: string,
    googleEmail: string,
    role: string,
  ) {
    const payload = { sub: userId, googleEmail, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get('jwt.expiresIn') || '7d',
      } as JwtSignOptions),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get('jwt.refreshExpiresIn') || '30d',
      } as JwtSignOptions),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
