import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateWastewaterTreatmentProcessDto,
  UpdateWastewaterTreatmentProcessDto,
} from '@green-track/shared/dtos';
import { UploadService } from '../../upload/upload.service';

@Injectable()
export class WastewaterTreatmentProcessService {
  constructor(
    private prisma: PrismaService,
    private uploadService: UploadService
  ) {}

  async create(dto: CreateWastewaterTreatmentProcessDto) {
    return this.prisma.wastewaterTreatmentProcess.create({
      data: {
        facilityId: dto.facilityId,
        treatmentType: dto.treatmentType,
        hasTreatment: dto.hasTreatment,
        processImageUrl: dto.processImageUrl,
        description: dto.description,
      },
    });
  }

  async findByFacility(facilityId: bigint) {
    return this.prisma.wastewaterTreatmentProcess.findFirst({
      where: { facilityId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: bigint) {
    return this.prisma.wastewaterTreatmentProcess.findUnique({
      where: { id },
    });
  }

  async update(id: bigint, dto: UpdateWastewaterTreatmentProcessDto) {
    // If updating image URL, delete old image
    if (dto.processImageUrl) {
      const existing = await this.findOne(id);
      if (existing?.processImageUrl) {
        const oldFilename = this.uploadService.getFilenameFromUrl(
          existing.processImageUrl
        );
        await this.uploadService.deleteFile(oldFilename);
      }
    }

    return this.prisma.wastewaterTreatmentProcess.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: bigint) {
    const process = await this.findOne(id);
    if (process?.processImageUrl) {
      const filename = this.uploadService.getFilenameFromUrl(
        process.processImageUrl
      );
      await this.uploadService.deleteFile(filename);
    }

    return this.prisma.wastewaterTreatmentProcess.delete({
      where: { id },
    });
  }
}
