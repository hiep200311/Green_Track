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
}
