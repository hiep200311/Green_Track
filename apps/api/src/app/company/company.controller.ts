import { Controller, Get, Patch, Param, Body, UseGuards, Post, Put } from '@nestjs/common';
import { CompanyService } from './company.service';
import { UpdateCompanyDto } from './dto/company.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('companies')
@UseGuards(JwtAuthGuard)
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.companyService.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateCompanyDto: UpdateCompanyDto) {
    return this.companyService.update(id, updateCompanyDto);
  }

  @Get(':id/emission-categories')
  async getEmissionCategories(@Param('id') companyId: string) {
    return this.companyService.getEmissionCategories(companyId);
  }

  @Put(':id/emission-categories/:categoryCode')
  async updateEmissionCategory(
    @Param('id') companyId: string,
    @Param('categoryCode') categoryCode: string,
    @Body('isEnabled') isEnabled: boolean
  ) {
    return this.companyService.updateEmissionCategory(companyId, categoryCode, isEnabled);
  }

  @Post(':id/emission-categories/initialize')
  async initializeEmissionCategories(@Param('id') companyId: string) {
    return this.companyService.initializeEmissionCategories(companyId);
  }
}
