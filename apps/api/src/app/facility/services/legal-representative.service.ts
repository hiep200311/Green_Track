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
    return this.prisma.legalRepresentative.create({
      data: {
        facilityId: dto.facilityId,
        fullName: dto.fullName,
        dateOfBirth: dto.dateOfBirth,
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
    return this.prisma.legalRepresentative.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: bigint) {
    return this.prisma.legalRepresentative.delete({
      where: { id },
    });
  }
}
