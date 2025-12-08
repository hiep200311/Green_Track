import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';

/**
 * Service để generate dữ liệu báo cáo GHG 53 trang
 * Sử dụng với docxtemplater
 */
@Injectable()
export class ReportGeneratorService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generate toàn bộ dữ liệu báo cáo từ reportId
   * @param reportId - ID của GhgReport
   * @returns Object chứa tất cả dữ liệu cho template DOCX
   */
  async generateReportData(reportId: number) {
    // 1. Lấy thông tin báo cáo chính
    const report = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(reportId) },
      include: {
        facility: {
          include: {
            company: true,
            legalRepresentatives: true,
            equipments: true,
            productionProcesses: true,
            wastewaterTreatmentProcesses: true,
          },
        },
        reportGeographicBoundaries: true,
        reportConstructionItems: { orderBy: { sortOrder: 'asc' } },
        reportScales: true,
        ghgEmissionScopes: true,
        scope1StationaryCombustions: { include: { fuelEmissionFactor: true } },
        scope1MobileCombustions: { include: { fuelEmissionFactor: true } },
        scope1RefrigerantLeakages: { include: { refrigerantFactor: true } },
        domesticWastewaterEmissions: { include: { wastewaterFactor: true } },
        scope2ElectricityEmissions: { include: { electricityFactor: true } },
        scope3IndirectEmissions: true,
        reportUncertaintyItems: {
          include: { mMethod: true, fSource: true },
        },
      },
    });

    if (!report) {
      throw new Error(`Report with ID ${reportId} not found`);
    }

    const facility = report.facility;
    const company = facility.company;
    const legalRep = facility.legalRepresentatives[0];
    const scale = report.reportScales[0];
    const geoBoundary = report.reportGeographicBoundaries[0];

    // ==========================================
    // SECTION 1: THÔNG TIN CHUNG
    // ==========================================
    const generalInfo = {
      // Thông tin công ty
      company_name: company?.name || '',
      company_sector: company?.sector || '',
      company_address: company?.address || '',
      company_city: company?.city || '',
      company_country: company?.country || '',

      // Thông tin cơ sở
      facility_name: facility.name,
      facility_capacity: facility.capacity || '',
      facility_address: facility.address || '',
      facility_business_license: facility.businessLicense || '',

      // Thông tin báo cáo
      report_year: report.reportYear,
      report_period_start: this.formatDate(report.periodStart),
      report_period_end: this.formatDate(report.periodEnd),
      report_control_method: report.controlMethod === 'control' ? 'Kiểm soát hoạt động' : 'Vận hành',
      report_description: report.description || '',

      // Đại diện pháp luật
      rep_full_name: legalRep?.fullName || '',
      rep_date_of_birth: legalRep?.dateOfBirth ? this.formatDate(legalRep.dateOfBirth) : '',
      rep_nationality: legalRep?.nationality || '',
      rep_position_title: legalRep?.positionTitle || '',
      rep_contact_address: legalRep?.contactAddress || '',
      rep_phone: legalRep?.phone || '',
      rep_email: legalRep?.email || '',
    };

    // ==========================================
    // SECTION 2: DANH MỤC THIẾT BỊ
    // ==========================================
    const equipmentList = facility.equipments.map((eq, idx) => ({
      eq_stt: idx + 1,
      eq_name: eq.equipmentName,
      eq_brand: eq.brand || '',
      eq_capacity: eq.capacity || '',
      eq_fuel_type: eq.fuelType || '',
      eq_quantity: eq.quantity || 0,
      eq_notes: eq.notes || '',
    }));

    // Quy trình sản xuất
    const productionProcesses = facility.productionProcesses.map((p, idx) => ({
      prod_stt: idx + 1,
      prod_image_url: p.processImageUrl || '',
      prod_description: p.description || '',
    }));

    // Quy trình xử lý
    const wastewaterProcesses = facility.wastewaterTreatmentProcesses.map((p, idx) => ({
      ww_stt: idx + 1,
      ww_treatment_type: this.getTreatmentTypeLabel(p.treatmentType),
      ww_has_treatment: p.hasTreatment ? 'Có' : 'Không',
      ww_image_url: p.processImageUrl || '',
      ww_description: p.description || '',
    }));

    // ==========================================
    // SECTION 3: RANH GIỚI ĐỊA LÝ
    // ==========================================
    const geographicBoundaryInfo = {
      boundary_east: geoBoundary?.eastBoundary || '',
      boundary_west: geoBoundary?.westBoundary || '',
      boundary_south: geoBoundary?.southBoundary || '',
      boundary_north: geoBoundary?.northBoundary || '',
    };

    // Tính tổng diện tích công trình trước
    const totalConstructionArea = report.reportConstructionItems.reduce(
      (sum, item) => sum + Number(item.areaM2),
      0
    );

    // Hạng mục công trình
    const constructionItems = report.reportConstructionItems.map((item, idx) => ({
      ci_stt: idx + 1,
      ci_name: item.itemName,
      ci_area_m2: this.formatNumber(item.areaM2),
      ci_area_percent: this.formatNumber((Number(item.areaM2) / totalConstructionArea) * 100, 2),
      ci_notes: item.notes || '',
    }));

    // ==========================================
    // SECTION 4: QUY MÔ
    // ==========================================
    const scaleInfo = {
      scale_facility_area_m2: scale ? this.formatNumber(scale.facilityAreaM2) : '',
      scale_boundary_method: scale?.boundaryMethod === 'OPERATIONAL_CONTROL' 
        ? 'Kiểm soát vận hành' 
        : 'Kiểm soát tài chính',
      scale_project_location: scale?.projectLocation || '',
      scale_emission_boundary_desc: scale?.emissionBoundaryDesc || '',
      scale_labor_count: scale?.laborCount || 0,
      scale_work_hours_per_shift: scale?.work_hours_per_shift || 8,
      scale_shifts_per_day: scale?.shifts_per_day || 1,
      scale_working_days_per_month: scale?.working_days_per_month || 26,
      scale_org_chart_url: scale?.orgChartImageUrl || '',
      scale_design_capacity: scale?.designCapacity || '',
      scale_initial_capital: scale ? this.formatNumber(scale.initialCharterCapital) : '',
    };

    // ==========================================
    // SECTION 5: PHẠM VI NHẬN DIỆN NGUỒN PHÁT THẢI
    // ==========================================
    const emissionScopes = report.ghgEmissionScopes.map((es, idx) => ({
      es_stt: idx + 1,
      es_scope: es.scope === '1' ? 'Phạm vi 1' : es.scope === '2' ? 'Phạm vi 2' : 'Phạm vi 3',
      es_category: this.getCategoryLabel(es.category),
      es_source_name: es.sourceName || '(Không có)',
      es_activity: es.activityOrEquipment || '',
      es_ghg_emitted: es.ghgEmitted,
    }));

    // Phân nhóm theo scope
    const scope1Sources = emissionScopes.filter(es => es.es_scope === 'Phạm vi 1');
    const scope2Sources = emissionScopes.filter(es => es.es_scope === 'Phạm vi 2');
    const scope3Sources = emissionScopes.filter(es => es.es_scope === 'Phạm vi 3');

    // ==========================================
    // SECTION 6: SCOPE 1 - ĐỐT CHÁY CỐ ĐỊNH
    // ==========================================
    const stationaryCombustions = report.scope1StationaryCombustions.map((sc, idx) => ({
      sc_stt: idx + 1,
      sc_fuel_type: sc.fuelEmissionFactor?.fuelType || '',
      sc_amount: this.formatNumber(sc.amount),
      sc_unit: sc.unit,
      sc_data_source: sc.dataSource || '',
      sc_density: this.formatNumber(sc.density, 6),
      sc_nvc: this.formatNumber(sc.nvc, 6),
      sc_ef_co2: this.formatNumber(sc.efCo2, 6),
      sc_ef_ch4: this.formatNumber(sc.efCh4, 6),
      sc_ef_n2o: this.formatNumber(sc.efN2o, 6),
      sc_gwp_ch4: this.formatNumber(sc.gwpCh4, 2),
      sc_gwp_n2o: this.formatNumber(sc.gwpN2o, 2),
      sc_mass: this.formatNumber(sc.mass, 6),
      sc_energy_consumed: this.formatNumber(sc.energyConsumed, 6),
      sc_emission_co2: this.formatNumber(sc.emissionCo2, 4),
      sc_emission_ch4: this.formatNumber(sc.emissionCh4, 6),
      sc_emission_n2o: this.formatNumber(sc.emissionN2o, 6),
      sc_emission_co2e: this.formatNumber(sc.emissionCo2e, 4),
    }));

    const totalStationaryCo2e = report.scope1StationaryCombustions.reduce(
      (sum, sc) => sum + Number(sc.emissionCo2e),
      0
    );

    // ==========================================
    // SECTION 7: SCOPE 1 - ĐỐT CHÁY DI ĐỘNG
    // ==========================================
    const mobileCombustions = report.scope1MobileCombustions.map((mc, idx) => ({
      mc_stt: idx + 1,
      mc_fuel_type: mc.fuelEmissionFactor?.fuelType || '',
      mc_amount: this.formatNumber(mc.amount),
      mc_unit: mc.unit,
      mc_data_source: mc.dataSource || '',
      mc_density: this.formatNumber(mc.density, 6),
      mc_nvc: this.formatNumber(mc.nvc, 6),
      mc_ef_co2: this.formatNumber(mc.efCo2, 6),
      mc_ef_ch4: this.formatNumber(mc.efCh4, 6),
      mc_ef_n2o: this.formatNumber(mc.efN2o, 6),
      mc_gwp_ch4: this.formatNumber(mc.gwpCh4, 2),
      mc_gwp_n2o: this.formatNumber(mc.gwpN2o, 2),
      mc_mass: this.formatNumber(mc.mass, 6),
      mc_energy_consumed: this.formatNumber(mc.energyConsumed, 6),
      mc_emission_co2: this.formatNumber(mc.emissionCo2, 4),
      mc_emission_ch4: this.formatNumber(mc.emissionCh4, 6),
      mc_emission_n2o: this.formatNumber(mc.emissionN2o, 6),
      mc_emission_co2e: this.formatNumber(mc.emissionCo2e, 4),
    }));

    const totalMobileCo2e = report.scope1MobileCombustions.reduce(
      (sum, mc) => sum + Number(mc.emissionCo2e),
      0
    );

    // ==========================================
    // SECTION 8: SCOPE 1 - RÒ RỈ MÔI CHẤT LẠNH
    // ==========================================
    const refrigerantLeakages = report.scope1RefrigerantLeakages.map((rl, idx) => ({
      rl_stt: idx + 1,
      rl_month: rl.month,
      rl_source_name: rl.sourceName || '',
      rl_refrigerant_type: rl.refrigerantType,
      rl_recharge_amount: this.formatNumber(rl.rechargeAmount, 4),
      rl_equipment_count: rl.equipmentCount || 0,
      rl_data_source: rl.dataSource || '',
      rl_gwp: this.formatNumber(rl.gwp, 2),
      rl_hscd: this.formatNumber(rl.hscd, 6),
      rl_emission_co2e: this.formatNumber(rl.emissionCo2e, 4),
    }));

    const totalRefrigerantCo2e = report.scope1RefrigerantLeakages.reduce(
      (sum, rl) => sum + Number(rl.emissionCo2e || 0),
      0
    );

    // ==========================================
    // SECTION 9: SCOPE 1 - NƯỚC THẢI SINH HOẠT
    // ==========================================
    const wastewaterEmissions = report.domesticWastewaterEmissions.map((dw, idx) => ({
      dw_stt: idx + 1,
      dw_month: dw.month,
      dw_working_days: dw.workingDays,
      dw_employee_count: dw.employeeCount,
      dw_data_source: dw.dataSource || '',
      dw_water_per_emp_day: this.formatNumber(dw.waterPerEmpDay, 4),
      dw_ef_co2e_per_m3: this.formatNumber(dw.efCo2ePerM3, 6),
      dw_wastewater_volume: this.formatNumber(dw.wastewaterVolume, 4),
      dw_emission_co2e: this.formatNumber(dw.emissionCo2e, 6),
    }));

    const totalWastewaterCo2e = report.domesticWastewaterEmissions.reduce(
      (sum, dw) => sum + Number(dw.emissionCo2e || 0),
      0
    );

    // ==========================================
    // SECTION 10: SCOPE 2 - ĐIỆN
    // ==========================================
    const electricityEmissions = report.scope2ElectricityEmissions.map((ee, idx) => ({
      ee_stt: idx + 1,
      ee_month: ee.month,
      ee_electricity_amount: this.formatNumber(ee.electricityAmount, 2),
      ee_unit: ee.unit,
      ee_data_source: ee.dataSource || '',
      ee_ef_co2_per_kwh: this.formatNumber(ee.efCo2PerKwh, 6),
      ee_emission_co2e: this.formatNumber(ee.emissionCo2e, 4),
    }));

    const totalElectricityCo2e = report.scope2ElectricityEmissions.reduce(
      (sum, ee) => sum + Number(ee.emissionCo2e || 0),
      0
    );

    // Tổng điện tiêu thụ theo năm
    const totalElectricityKwh = report.scope2ElectricityEmissions.reduce(
      (sum, ee) => sum + Number(ee.electricityAmount),
      0
    );

    // ==========================================
    // SECTION 11: SCOPE 3 - PHÁT THẢI GIÁN TIẾP KHÁC
    // ==========================================
    const scope3Emissions = report.scope3IndirectEmissions.map((s3, idx) => ({
      s3_stt: idx + 1,
      s3_category: this.getScope3CategoryLabel(s3.category),
      s3_item_name: s3.itemName,
      s3_emission_value: this.formatNumber(s3.emissionValue, 4),
      s3_unit: s3.unit,
    }));

    // Phân nhóm Scope 3 theo category
    const scope3ByCategory = {
      cat3_transport: scope3Emissions.filter(s => s.s3_category.includes('Dịch vụ vận tải')),
      cat4_external: scope3Emissions.filter(s => s.s3_category.includes('Sử dụng sản phẩm bên ngoài')),
      cat5_org_products: scope3Emissions.filter(s => s.s3_category.includes('Sử dụng sản phẩm của tổ chức')),
      cat6_other: scope3Emissions.filter(s => s.s3_category.includes('Các nguồn khác')),
    };

    const totalScope3Co2e = report.scope3IndirectEmissions.reduce(
      (sum, s3) => sum + Number(s3.emissionValue),
      0
    );

    // ==========================================
    // SECTION 12: TỔNG HỢP PHÁT THẢI
    // ==========================================
    const totalScope1Co2e = totalStationaryCo2e + totalMobileCo2e + totalRefrigerantCo2e + totalWastewaterCo2e;
    const totalScope2Co2e = totalElectricityCo2e;
    const grandTotalCo2e = totalScope1Co2e + totalScope2Co2e + totalScope3Co2e;

    const emissionSummary = {
      // Scope 1 breakdown
      total_stationary_co2e: this.formatNumber(totalStationaryCo2e, 4),
      total_mobile_co2e: this.formatNumber(totalMobileCo2e, 4),
      total_refrigerant_co2e: this.formatNumber(totalRefrigerantCo2e, 4),
      total_wastewater_co2e: this.formatNumber(totalWastewaterCo2e, 6),
      total_scope1_co2e: this.formatNumber(totalScope1Co2e, 4),
      scope1_percent: this.formatNumber((totalScope1Co2e / grandTotalCo2e) * 100, 2),

      // Scope 2
      total_electricity_kwh: this.formatNumber(totalElectricityKwh, 2),
      total_scope2_co2e: this.formatNumber(totalScope2Co2e, 4),
      scope2_percent: this.formatNumber((totalScope2Co2e / grandTotalCo2e) * 100, 2),

      // Scope 3
      total_scope3_co2e: this.formatNumber(totalScope3Co2e, 4),
      scope3_percent: this.formatNumber((totalScope3Co2e / grandTotalCo2e) * 100, 2),

      // Grand total
      grand_total_co2e: this.formatNumber(grandTotalCo2e, 4),
    };

    // ==========================================
    // SECTION 13: ĐÁNH GIÁ ĐỘ KHÔNG CHẮC CHẮN
    // ==========================================
    const uncertaintyItems = report.reportUncertaintyItems.map((ui, idx) => ({
      ui_stt: idx + 1,
      ui_fuel_name: ui.fuelName,
      ui_emission_category: this.getCategoryLabel(ui.emissionCategory),
      ui_statistical_method: ui.statisticalMethod,
      ui_emission_factor_source: ui.emissionFactorSource,
      ui_m_score: ui.mScore,
      ui_m_method_desc: ui.mMethod?.description || '',
      ui_f_score: ui.fScore,
      ui_f_source_desc: ui.fSource?.description || '',
      ui_p_score: this.formatNumber(ui.pScore, 4),
      ui_share_percent_k: this.formatNumber(ui.sharePercentK, 4),
      ui_u_score: this.formatNumber(ui.uScore, 6),
    }));

    const totalUScore = report.reportUncertaintyItems.reduce(
      (sum, ui) => sum + Number(ui.uScore),
      0
    );

    const uncertaintySummary = {
      total_u_score: this.formatNumber(totalUScore, 4),
      uncertainty_level: this.getUncertaintyLevel(totalUScore),
    };

    // ==========================================
    // METADATA & DATES
    // ==========================================
    const metadata = {
      generated_at: this.formatDateTime(new Date()),
      generated_date: this.formatDate(new Date()),
      current_year: new Date().getFullYear(),
    };

    // ==========================================
    // RETURN COMPLETE DATA OBJECT
    // ==========================================
    return {
      // Metadata
      ...metadata,

      // Section 1: General Info
      ...generalInfo,

      // Section 2: Equipment & Processes
      equipment_list: equipmentList,
      equipment_count: equipmentList.length,
      production_processes: productionProcesses,
      production_process_count: productionProcesses.length,
      wastewater_processes: wastewaterProcesses,
      wastewater_process_count: wastewaterProcesses.length,

      // Section 3: Geographic Boundary
      ...geographicBoundaryInfo,
      construction_items: constructionItems,
      construction_item_count: constructionItems.length,
      total_construction_area: this.formatNumber(totalConstructionArea, 2),

      // Section 4: Scale
      ...scaleInfo,

      // Section 5: Emission Scopes
      emission_scopes: emissionScopes,
      scope1_sources: scope1Sources,
      scope2_sources: scope2Sources,
      scope3_sources: scope3Sources,
      scope1_source_count: scope1Sources.length,
      scope2_source_count: scope2Sources.length,
      scope3_source_count: scope3Sources.length,

      // Section 6-9: Scope 1 Details
      stationary_combustions: stationaryCombustions,
      stationary_combustion_count: stationaryCombustions.length,
      mobile_combustions: mobileCombustions,
      mobile_combustion_count: mobileCombustions.length,
      refrigerant_leakages: refrigerantLeakages,
      refrigerant_leakage_count: refrigerantLeakages.length,
      wastewater_emissions: wastewaterEmissions,
      wastewater_emission_count: wastewaterEmissions.length,

      // Section 10: Scope 2
      electricity_emissions: electricityEmissions,
      electricity_emission_count: electricityEmissions.length,

      // Section 11: Scope 3
      scope3_emissions: scope3Emissions,
      scope3_emission_count: scope3Emissions.length,
      ...scope3ByCategory,

      // Section 12: Summary
      ...emissionSummary,

      // Section 13: Uncertainty
      uncertainty_items: uncertaintyItems,
      uncertainty_item_count: uncertaintyItems.length,
      ...uncertaintySummary,
    };
  }

  // ==========================================
  // HELPER METHODS
  // ==========================================

  private formatDate(date: Date | null): string {
    if (!date) return '';
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(date));
  }

  private formatDateTime(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  private formatNumber(value: Decimal | number | null | undefined, decimals = 2): string {
    if (value === null || value === undefined) return '0';
    const num = typeof value === 'number' ? value : Number(value);
    return new Intl.NumberFormat('vi-VN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  }

  private getTreatmentTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      WASTEWATER: 'Xử lý nước thải',
      AIR_EMISSION: 'Xử lý khí thải',
      SOLID_WASTE: 'Xử lý chất thải rắn',
      OTHER: 'Khác',
    };
    return labels[type] || type;
  }

  private getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      'stationary-combustion': 'Đốt cháy cố định',
      'mobile-combustion': 'Đốt cháy di động',
      'fugitive': 'Phát tán (rò rỉ ga lạnh)',
      'wastewater': 'Nước thải sinh hoạt',
      'electricity': 'Tiêu thụ điện',
      'transportation-services': 'Dịch vụ vận tải',
      'org-products': 'Sử dụng sản phẩm của tổ chức',
      'external-products': 'Sử dụng sản phẩm bên ngoài',
      'other-sources': 'Các nguồn khác',
    };
    return labels[category] || category;
  }

  private getScope3CategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      CAT3_TRANSPORT: 'Category 3 – Dịch vụ vận tải',
      CAT4_EXTERNAL_USE: 'Category 4 – Sử dụng sản phẩm bên ngoài',
      CAT5_ORG_PRODUCTS: 'Category 5 – Sử dụng sản phẩm của tổ chức',
      CAT6_OTHER: 'Category 6 – Các nguồn khác',
    };
    return labels[category] || category;
  }

  private getUncertaintyLevel(uScore: number): string {
    if (uScore <= 5) return 'Rất tốt (Level 1)';
    if (uScore <= 10) return 'Tốt (Level 2)';
    if (uScore <= 20) return 'Trung bình (Level 3)';
    return 'Kém (Level 4)';
  }
}
