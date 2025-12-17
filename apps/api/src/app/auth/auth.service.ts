import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.prismaService.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    let companyId = registerDto.companyId;

    // Auto-create company if companyId not provided
    if (!companyId && registerDto.companyName) {
      const newCompany = await this.prismaService.company.create({
        data: {
          name: registerDto.companyName,
          // Other fields will be updated later by user
        },
      });
      companyId = newCompany.id;

      // Initialize default emission categories
      await this.initializeEmissionCategories(companyId);
    } else if (!companyId) {
      // If no companyId and no companyName, create a placeholder company
      const newCompany = await this.prismaService.company.create({
        data: {
          name: `Company_${Date.now()}`, // Temporary name
        },
      });
      companyId = newCompany.id;

      // Initialize default emission categories
      await this.initializeEmissionCategories(companyId);
    }

    const user = await this.prismaService.user.create({
      data: {
        email: registerDto.email,
        passwordHash: hashedPassword,
        fullName: registerDto.fullName,
        phone: registerDto.phone,
        companyId: companyId,
        role: 'COMPANY_ADMIN',
        isActive: true,
      },
    });

    const tokens = await this.generateTokens(
      user.id.toString(),
      user.email,
      user.role,
    );

    return {
      ...tokens,
      user: {
        id: user.id.toString(),
        companyId: user.companyId?.toString(),
        email: user.email,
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

  async login(loginDto: LoginDto) {
    const user = await this.prismaService.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    await this.prismaService.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const tokens = await this.generateTokens(
      user.id.toString(),
      user.email,
      user.role,
    );

    return {
      ...tokens,
      user: {
        id: user.id.toString(),
        companyId: user.companyId?.toString(),
        email: user.email,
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

  async validateUser(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        companyId: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLogin: true,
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
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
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

  private async initializeEmissionCategories(companyId: bigint) {
    const defaultCategories = [
      { categoryCode: 'S1_STATIONARY', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_MOBILE', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_FUGITIVE', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_WASTEWATER', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S2_ELECTRICITY', scope: 'SCOPE2', isEnabled: true },
    ];

    // Create categories with categoryCode
    await this.prismaService.companyEmissionCategory.createMany({
      data: defaultCategories.map((cat) => ({
        companyId,
        ...cat,
      })),
    });

    // Create SCOPE3 separately (categoryCode is nullable)
    await this.prismaService.companyEmissionCategory.create({
      data: {
        company: {
          connect: { id: companyId },
        },
        categoryCode: undefined,
        scope: 'SCOPE3',
        isEnabled: true,
      },
    });
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get('jwt.expiresIn') || '7d',
      } as any),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get('jwt.refreshExpiresIn') || '30d',
      } as any),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
