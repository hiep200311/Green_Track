import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateCompanyDto, CompanyResponseDto } from './dto/company.dto';

@Injectable()
export class CompanyService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: string): Promise<CompanyResponseDto> {
    const company = await this.prisma.company.findUnique({
      where: { id: BigInt(id) },
      include: {
        companyEmissionCategories: true,
      },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.mapToResponseDto(company);
  }

  async update(id: string, dto: UpdateCompanyDto): Promise<CompanyResponseDto> {
    const existing = await this.prisma.company.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('Company not found');
    }

    // Update company basic info
    const company = await this.prisma.company.update({
      where: { id: BigInt(id) },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.sector !== undefined && { sector: dto.sector }),
        ...(dto.country !== undefined && { country: dto.country }),
        ...(dto.state !== undefined && { state: dto.state }),
        ...(dto.city !== undefined && { city: dto.city }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.postalCode !== undefined && { postalCode: dto.postalCode }),
      },
    });

    // Handle emission categories if provided
    if (dto.emissionCategories && dto.emissionCategories.length > 0) {
      // Delete existing categories
      await this.prisma.companyEmissionCategory.deleteMany({
        where: { companyId: BigInt(id) },
      });

      // Create new categories
      await this.prisma.companyEmissionCategory.createMany({
        data: dto.emissionCategories.map((cat) => ({
          companyId: BigInt(id),
          categoryCode: cat.categoryCode,
          scope: cat.scope,
          isEnabled: cat.isEnabled ?? true,
        })),
      });
    }

    // Fetch updated company with categories
    const updatedCompany = await this.prisma.company.findUnique({
      where: { id: BigInt(id) },
      include: {
        companyEmissionCategories: true,
      },
    });

    return this.mapToResponseDto(updatedCompany);
  }

  private mapToResponseDto(company: any): CompanyResponseDto {
    return {
      id: company.id.toString(),
      name: company.name,
      sector: company.sector,
      country: company.country,
      state: company.state,
      city: company.city,
      address: company.address,
      latitude: company.latitude ? parseFloat(company.latitude.toString()) : undefined,
      longitude: company.longitude ? parseFloat(company.longitude.toString()) : undefined,
      postalCode: company.postalCode,
      createdAt: company.createdAt,
      updatedAt: company.updatedAt,
      emissionCategories: company.companyEmissionCategories?.map((cat: any) => ({
        id: cat.id.toString(),
        categoryCode: cat.categoryCode,
        scope: cat.scope,
        isEnabled: cat.isEnabled,
      })),
    };
  }

  async getEmissionCategories(companyId: string) {
    const categories = await this.prisma.companyEmissionCategory.findMany({
      where: { companyId: BigInt(companyId) },
      orderBy: [{ scope: 'asc' }, { categoryCode: 'asc' }],
    });

    return categories.map((cat) => ({
      id: cat.id.toString(),
      companyId: cat.companyId.toString(),
      categoryCode: cat.categoryCode,
      scope: cat.scope,
      isEnabled: cat.isEnabled,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt,
    }));
  }

  async updateEmissionCategory(companyId: string, categoryCode: string, isEnabled: boolean) {
    // Handle Scope 3 (no categoryCode)
    const whereClause = categoryCode === '' 
      ? { companyId: BigInt(companyId), scope: 'SCOPE3', categoryCode: null }
      : { companyId: BigInt(companyId), categoryCode };

    const category = await this.prisma.companyEmissionCategory.findFirst({
      where: whereClause,
    });

    if (!category) {
      throw new NotFoundException('Emission category not found');
    }

    const updated = await this.prisma.companyEmissionCategory.update({
      where: { id: category.id },
      data: { isEnabled },
    });

    return {
      id: updated.id.toString(),
      companyId: updated.companyId.toString(),
      categoryCode: updated.categoryCode,
      scope: updated.scope,
      isEnabled: updated.isEnabled,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }

  async initializeEmissionCategories(companyId: string) {
    // Check if categories already exist
    const existing = await this.prisma.companyEmissionCategory.findMany({
      where: { companyId: BigInt(companyId) },
    });

    if (existing.length > 0) {
      return existing.map((cat) => ({
        id: cat.id.toString(),
        companyId: cat.companyId.toString(),
        categoryCode: cat.categoryCode,
        scope: cat.scope,
        isEnabled: cat.isEnabled,
        createdAt: cat.createdAt,
        updatedAt: cat.updatedAt,
      }));
    }

    // Create default categories
    const defaultCategories = [
      { categoryCode: 'S1_STATIONARY', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_MOBILE', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_FUGITIVE', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S1_WASTEWATER', scope: 'SCOPE1', isEnabled: true },
      { categoryCode: 'S2_ELECTRICITY', scope: 'SCOPE2', isEnabled: true },
      { categoryCode: null, scope: 'SCOPE3', isEnabled: true }, // Scope 3 has no categoryCode
    ];

    await this.prisma.companyEmissionCategory.createMany({
      data: defaultCategories.map((cat) => ({
        companyId: BigInt(companyId),
        ...cat,
      })),
    });

    const categories = await this.prisma.companyEmissionCategory.findMany({
      where: { companyId: BigInt(companyId) },
    });

    return categories.map((cat) => ({
      id: cat.id.toString(),
      companyId: cat.companyId.toString(),
      categoryCode: cat.categoryCode,
      scope: cat.scope,
      isEnabled: cat.isEnabled,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt,
    }));
  }
}
