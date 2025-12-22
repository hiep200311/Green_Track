import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateLegalRepresentativeDto,
  UpdateLegalRepresentativeDto,
} from '@green-track/shared/dtos';

@Injectable()
export class LegalRepresentativeService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateLegalRepresentativeDto) {
    // Convert dateOfBirth to proper ISO-8601 DateTime format if needed
    let dateOfBirth: Date | undefined = undefined;
    if (dto.dateOfBirth) {
      // If it's a string in YYYY-MM-DD format, convert to Date
      if (typeof dto.dateOfBirth === 'string') {
        // Check if it's already ISO-8601 (has time component)
        if (dto.dateOfBirth.includes('T')) {
          dateOfBirth = new Date(dto.dateOfBirth);
        } else {
          // Add time component to make it valid ISO-8601
          dateOfBirth = new Date(`${dto.dateOfBirth}T00:00:00.000Z`);
        }
      } else if (dto.dateOfBirth instanceof Date) {
        dateOfBirth = dto.dateOfBirth;
      }
    }

    return this.prisma.legalRepresentative.create({
      data: {
        facilityId: dto.facilityId,
        fullName: dto.fullName,
        dateOfBirth: dateOfBirth,
        nationality: dto.nationality,
        positionTitle: dto.positionTitle,
        contactAddress: dto.contactAddress,
        phone: dto.phone,
        email: dto.email,
      },
    });
  }

  async findAllByFacility(facilityId: bigint) {
    return this.prisma.legalRepresentative.findMany({
      where: { facilityId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: bigint) {
    return this.prisma.legalRepresentative.findUnique({
      where: { id },
    });
  }

  async update(id: bigint, dto: UpdateLegalRepresentativeDto) {
    // Convert dateOfBirth if provided
    const updateData: any = { ...dto };
    if (dto.dateOfBirth) {
      if (typeof dto.dateOfBirth === 'string') {
        if (dto.dateOfBirth.includes('T')) {
          updateData.dateOfBirth = new Date(dto.dateOfBirth);
        } else {
          updateData.dateOfBirth = new Date(`${dto.dateOfBirth}T00:00:00.000Z`);
        }
      } else if (dto.dateOfBirth instanceof Date) {
        updateData.dateOfBirth = dto.dateOfBirth;
      }
    }

    return this.prisma.legalRepresentative.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: bigint) {
    return this.prisma.legalRepresentative.delete({
      where: { id },
    });
  }
}
