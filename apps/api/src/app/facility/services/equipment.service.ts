import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateEquipmentDto,
  UpdateEquipmentDto,
} from '@green-track/shared/dtos';

@Injectable()
export class EquipmentService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateEquipmentDto) {
    return this.prisma.equipment.create({
      data: {
        facilityId: dto.facilityId,
        equipmentName: dto.equipmentName,
        brand: dto.brand,
        capacity: dto.capacity,
        fuelType: dto.fuelType,
        quantity: dto.quantity,
        notes: dto.notes,
      },
    });
  }

  async findAllByFacility(facilityId: bigint) {
    return this.prisma.equipment.findMany({
      where: { facilityId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: bigint) {
    return this.prisma.equipment.findUnique({
      where: { id },
    });
  }

  async update(id: bigint, dto: UpdateEquipmentDto) {
    return this.prisma.equipment.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: bigint) {
    return this.prisma.equipment.delete({
      where: { id },
    });
  }
}
