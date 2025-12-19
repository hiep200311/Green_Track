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
        reportScales: {
          include: {
            productOutputs: { orderBy: { sortOrder: 'asc' } },
            carbonSinks: true,
          },
        },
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
    }) as any;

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
    // SECTION 4a: SẢN PHẨM/SẢN LƯỢNG
    // ==========================================
    const productOutputs = scale?.productOutputs || [];
    const productOutputList = productOutputs.map((p: any, idx: number) => ({
      po_stt: idx + 1,
      po_product_name: p.productName,
      po_unit: p.unit,
      // New field name: outputAmount (former 'quantity' renamed to 'outputAmount')
      po_output_amount: p.outputAmount ? this.formatNumber(p.outputAmount) : (p.quantity ? this.formatNumber(p.quantity) : ''),
      // Backwards compatibility
      po_quantity: p.quantity ? this.formatNumber(p.quantity) : ''
    }));

    // Danh sách tên sản phẩm ngăn cách bằng dấu phẩy
    const productNamesList = productOutputs
      .map((p: any) => p.productName)
      .join(', ');

    // ==========================================
    // SECTION 4b: BỂ HẤP THỤ KNK
    // ==========================================
    const carbonSinks = scale?.carbonSinks || [];
    
    // Chỉ lấy những carbon sinks có isDisplayed = true
    const displayedCarbonSinks = carbonSinks.filter((s: any) => s.isDisplayed);
    
    const carbonSinkList = displayedCarbonSinks.map((s: any, idx: number) => ({
      cs_stt: idx + 1,
      cs_area_ha: this.formatNumber(s.areaHa),
      cs_absorption_factor: this.formatNumber(s.absorptionFactor),
      cs_absorption_tco2: this.formatNumber(s.absorptionTCo2),
    }));

    // Tổng hấp thụ CO2 (chỉ tính những sink được display)
    const totalCarbonAbsorption = displayedCarbonSinks.reduce(
      (sum: number, s: any) => sum + Number(s.absorptionTCo2), 
      0
    );

    // Tổng diện tích các bể hấp thụ
    const totalCarbonSinkArea = displayedCarbonSinks.reduce(
      (sum: number, s: any) => sum + Number(s.areaHa),
      0
    );

    // Hệ số hấp thụ trung bình (weighted average)
    const avgAbsorptionFactor = totalCarbonSinkArea > 0
      ? totalCarbonAbsorption / totalCarbonSinkArea
      : 2.0;

    // ==========================================
    // SECTION 4c: BẢNG TỔNG HỢP LƯỢNG NHIÊN LIỆU TIÊU THỤ
    // ==========================================
    // SECTION 4c: BẢNG TỔNG HỢP LƯỢNG NHIÊN LIỆU TIÊU THỤ
    // ==========================================
    
    // 1. Tổng điện tiêu thụ (Scope 2)
    const totalElectricityConsumption = report.scope2ElectricityEmissions?.reduce(
      (sum: number, ee: any) => sum + Number(ee.electricityAmount || 0),
      0
    ) || 0;

    // 2. Tổng nước thải (Scope 1)
    const totalWastewaterVolume = report.domesticWastewaterEmissions?.reduce(
      (sum: number, dw: any) => sum + Number(dw.wastewaterVolume || 0),
      0
    ) || 0;

    // 3. Tổng nhiên liệu cố định + di động (group by fuel type)
    const fuelConsumptionMap = new Map<string, { amount: number; unit: string }>();
    
    // Từ đốt cháy cố định
    report.scope1StationaryCombustions?.forEach((sc: any) => {
      const fuelType = sc.fuelEmissionFactor?.fuelType || 'Không xác định';
      const current = fuelConsumptionMap.get(fuelType) || { amount: 0, unit: sc.unit };
      current.amount += Number(sc.amount || 0);
      fuelConsumptionMap.set(fuelType, current);
    });

    // Từ đốt cháy di động
    report.scope1MobileCombustions?.forEach((mc: any) => {
      const fuelType = mc.fuelEmissionFactor?.fuelType || 'Không xác định';
      const current = fuelConsumptionMap.get(fuelType) || { amount: 0, unit: mc.unit };
      current.amount += Number(mc.amount || 0);
      fuelConsumptionMap.set(fuelType, current);
    });

    // Build fuel consumption summary table
    const fuelConsumptionSummary = [];
    let summaryCounter = 0;

    // Dòng 1: Điện
    if (totalElectricityConsumption > 0) {
      summaryCounter++;
      fuelConsumptionSummary.push({
        fcs_stt: summaryCounter,
        fcs_category: 'Điện',
        fcs_unit: 'kWh/năm',
        fcs_amount: this.formatNumber(totalElectricityConsumption, 0),
      });
    }

    // Dòng 2: Nước
    if (totalWastewaterVolume > 0) {
      summaryCounter++;
      fuelConsumptionSummary.push({
        fcs_stt: summaryCounter,
        fcs_category: 'Nước',
        fcs_unit: 'm³/năm',
        fcs_amount: this.formatNumber(totalWastewaterVolume, 0),
      });
    }

    // Dòng 3: Nhiên liệu (header row - không có STT)
    if (fuelConsumptionMap.size > 0) {
      fuelConsumptionSummary.push({
        fcs_stt: '',
        fcs_category: 'Nhiên liệu',
        fcs_unit: '',
        fcs_amount: '',
      });

      // Chi tiết từng loại nhiên liệu (indent)
      fuelConsumptionMap.forEach((data, fuelType) => {
        fuelConsumptionSummary.push({
          fcs_stt: '',
          fcs_category: `  ${fuelType}`, // Indent với 2 spaces
          fcs_unit: data.unit,
          fcs_amount: this.formatNumber(data.amount, 0),
        });
      });
    }

    // ==========================================
    // SECTION 4d: BẢNG PHÂN TÍCH LƯỢNG NHIÊN LIỆU (DYNAMIC COLUMNS)
    // ==========================================
    
    // Tạo dynamic columns cho bảng fuel breakdown
    const fuelBreakdownColumns = Array.from(fuelConsumptionMap.entries()).map(([fuelType, data]) => ({
      fb_header: `Lượng ${fuelType} sử dụng`,
      fb_unit: `(${data.unit})`,
      fb_value: this.formatNumber(data.amount, 0),
    }));

    // Nguồn dữ liệu chung
    const fuelBreakdownDataSource = 'Thống kê, biên bản giao nhận';

    // ==========================================
    // SECTION 4e: BẢNG CHI TIẾT PHÁT THẢI THEO LOẠI NHIÊN LIỆU
    // ==========================================
    
    // Group stationary combustion by fuel type
    const stationaryByFuel = new Map<string, any[]>();
    report.scope1StationaryCombustions?.forEach((sc: any) => {
      const fuelType = sc.fuelEmissionFactor?.fuelType || 'Không xác định';
      if (!stationaryByFuel.has(fuelType)) {
        stationaryByFuel.set(fuelType, []);
      }
      stationaryByFuel.get(fuelType)!.push(sc);
    });

    // Generate tables for stationary fuels
    const stationaryFuelTables = Array.from(stationaryByFuel.entries()).map(([fuelType, records]) => {
      const totalEmission = records.reduce((sum, r) => sum + Number(r.emissionCo2e || 0), 0);
      const unit = records[0]?.unit || 'lít';
      
      return {
        sft_title: `Nguồn đốt cháy cố định - ${fuelType}`,
        sft_description: `Kết quả tính toán phát thải từ nguồn đốt cháy cố định sử dụng ${fuelType} là ${this.formatNumber(totalEmission, 2)} tấn CO₂e, được tính toán chi tiết trong bảng sau:`,
        sft_fuel_type: fuelType,
        sft_unit: unit,
        sft_total_emission: this.formatNumber(totalEmission, 2),
        sft_rows: records.map(r => ({
          sft_amount: this.formatNumber(r.amount, 0),
          sft_mass: this.formatNumber(r.mass, 2),
          sft_nvc: this.formatNumber(r.nvc, 6),
          sft_emission_co2e: this.formatNumber(r.emissionCo2e, 2),
        }))
      };
    });

    // Group mobile combustion by fuel type
    const mobileByFuel = new Map<string, any[]>();
    report.scope1MobileCombustions?.forEach((mc: any) => {
      const fuelType = mc.fuelEmissionFactor?.fuelType || 'Không xác định';
      if (!mobileByFuel.has(fuelType)) {
        mobileByFuel.set(fuelType, []);
      }
      mobileByFuel.get(fuelType)!.push(mc);
    });

    // Generate tables for mobile fuels
    const mobileFuelTables = Array.from(mobileByFuel.entries()).map(([fuelType, records]) => {
      const totalEmission = records.reduce((sum, r) => sum + Number(r.emissionCo2e || 0), 0);
      const unit = records[0]?.unit || 'lít';
      
      return {
        mft_title: `Nguồn đốt cháy di động - ${fuelType}`,
        mft_description: `Kết quả tính toán phát thải từ nguồn đốt cháy di động sử dụng ${fuelType} là ${this.formatNumber(totalEmission, 2)} tấn CO₂e, được tính toán chi tiết trong bảng sau:`,
        mft_fuel_type: fuelType,
        mft_unit: unit,
        mft_total_emission: this.formatNumber(totalEmission, 2),
        mft_rows: records.map(r => ({
          mft_amount: this.formatNumber(r.amount, 0),
          mft_mass: this.formatNumber(r.mass, 2),
          mft_nvc: this.formatNumber(r.nvc, 6),
          mft_emission_co2e: this.formatNumber(r.emissionCo2e, 2),
        }))
      };
    });

    // ==========================================
    // SECTION 5: PHẠM VI NHẬN DIỆN NGUỒN PHÁT THẢI
    // ==========================================
    // Helper function để xác định scope đúng dựa trên category
    const getCorrectScope = (category: string, originalScope: string): string => {
      // Scope 1: đốt cháy cố định, di động, rò rỉ ga lạnh, nước thải
      if (
        category.includes('stationary') ||
        category.includes('mobile') ||
        category.includes('fugitive') ||
        category.includes('wastewater')
      ) {
        return '1';
      }
      // Scope 2: tiêu thụ điện
      if (category.includes('electricity')) {
        return '2';
      }
      // Scope 3: các nguồn gián tiếp khác
      if (
        category.includes('transport') ||
        category.includes('org-products') ||
        category.includes('external') ||
        category.includes('other')
      ) {
        return '3';
      }
      // Fallback: sử dụng giá trị gốc
      return originalScope;
    };

    const emissionScopes = report.ghgEmissionScopes.map((es, idx) => {
      const correctedScope = getCorrectScope(es.category, es.scope);
      return {
        es_stt: idx + 1,
        es_scope: correctedScope === '1' ? 'Phạm vi 1' : correctedScope === '2' ? 'Phạm vi 2' : 'Phạm vi 3',
        es_category: this.getCategoryLabel(es.category),
        es_source_name: this.getSourceNameLabel(es.sourceName),
        es_activity: es.activityOrEquipment || '',
        es_ghg_emitted: es.ghgEmitted,
      };
    });

    // Phân nhóm theo scope
    const scope1Sources = emissionScopes.filter(es => es.es_scope === 'Phạm vi 1');
    const scope2Sources = emissionScopes.filter(es => es.es_scope === 'Phạm vi 2');
    const scope3Sources = emissionScopes.filter(es => es.es_scope === 'Phạm vi 3');

    // Chi tiết khí nhà kính phát sinh (với đánh dấu x cho từng loại khí)
    const ghgDetailScopes = report.ghgEmissionScopes.map((es, idx) => {
      const ghgEmitted = es.ghgEmitted || '';
      const correctedScope = getCorrectScope(es.category, es.scope);
      return {
        ghg_stt: idx + 1,
        ghg_source_name: this.getCategoryLabel(es.category),
        ghg_activity: es.activityOrEquipment || '',
        ghg_fuel_type: this.getSourceNameLabel(es.sourceName),
        ghg_co2: ghgEmitted.includes('CO₂') || ghgEmitted.includes('CO2') ? 'x' : '',
        ghg_ch4: ghgEmitted.includes('CH₄') || ghgEmitted.includes('CH4') ? 'x' : '',
        ghg_n2o: ghgEmitted.includes('N₂O') || ghgEmitted.includes('N2O') ? 'x' : '',
        ghg_hfc: ghgEmitted.includes('HFC') ? 'x' : '',
        ghg_hcfc: ghgEmitted.includes('HCFC') || ghgEmitted.includes('PFC') ? 'x' : '',
        ghg_sf6: ghgEmitted.includes('SF₆') || ghgEmitted.includes('SF6') ? 'x' : '',
        ghg_scope: correctedScope === '1' ? 'Phạm vi 1' : correctedScope === '2' ? 'Phạm vi 2' : 'Phạm vi 3',
      };
    });

    const ghgDetailScope1 = ghgDetailScopes.filter(g => g.ghg_scope === 'Phạm vi 1');
    const ghgDetailScope2 = ghgDetailScopes.filter(g => g.ghg_scope === 'Phạm vi 2');
    const ghgDetailScope3 = ghgDetailScopes.filter(g => g.ghg_scope === 'Phạm vi 3');

    // Bảng STATIONARY_SOURCE - Lấy TẤT CẢ dữ liệu từ GhgEmissionScope (không lọc gì)
    // Format giống GHG_DETAIL_SCOPE1: TT | Nguồn | Hoạt động | Loại NL | 5 cột khí
    const stationarySourceTable = report.ghgEmissionScopes
      .filter(es => es.scope === 'scope1' && es.category.includes('stationary'))
      .map((es, idx) => {
        const ghgEmitted = es.ghgEmitted || '';
        const hfcs = (ghgEmitted.includes('HFC') || ghgEmitted.includes('HCFC')) ? 'x' : '';
        return {
          stt: idx + 1,
          source_name: this.getCategoryLabel(es.category),
          activity: es.activityOrEquipment || '',
          fuel_type: this.getSourceNameLabel(es.sourceName),
          co2: ghgEmitted.includes('CO₂') || ghgEmitted.includes('CO2') ? 'x' : '',
          ch4: ghgEmitted.includes('CH₄') || ghgEmitted.includes('CH4') ? 'x' : '',
          n2o: ghgEmitted.includes('N₂O') || ghgEmitted.includes('N2O') ? 'x' : '',
          hfcs: hfcs,
          sf6: ghgEmitted.includes('SF₆') || ghgEmitted.includes('SF6') ? 'x' : '',
        };
      });

    const mobileSourceTable = report.ghgEmissionScopes
      .filter(es => es.scope === 'scope1' && es.category.includes('mobile'))
      .map((es, idx) => {
        const ghgEmitted = es.ghgEmitted || '';
        const hfcs = (ghgEmitted.includes('HFC') || ghgEmitted.includes('HCFC')) ? 'x' : '';
        return {
          stt: idx + 1,
          source_name: this.getCategoryLabel(es.category),
          activity: es.activityOrEquipment || '',
          fuel_type: this.getSourceNameLabel(es.sourceName),
          co2: ghgEmitted.includes('CO₂') || ghgEmitted.includes('CO2') ? 'x' : '',
          ch4: ghgEmitted.includes('CH₄') || ghgEmitted.includes('CH4') ? 'x' : '',
          n2o: ghgEmitted.includes('N₂O') || ghgEmitted.includes('N2O') ? 'x' : '',
          hfcs: hfcs,
          sf6: ghgEmitted.includes('SF₆') || ghgEmitted.includes('SF6') ? 'x' : '',
        };
      });

    // REFRIGERANT_SOURCE: Theo hình 1 - Dữ liệu thu thập | Số lượng (cái) | Môi chất | Nguồn dữ liệu
    const refrigerantSourceTable = report.scope1RefrigerantLeakages.map((rl, idx) => ({
      stt: idx + 1,
      equipment_info: rl.sourceName || 'Máy lạnh',  // Dữ liệu thu thập
      equipment_count: rl.equipmentCount || 0,  // Số lượng (cái)
      refrigerant_type: this.getRefrigerantLabel(rl.refrigerantType),  // Môi chất (description)
      data_source: rl.dataSource || 'Thống kê tại sản',  // Nguồn dữ liệu
    }));

    // REFRIGERANT_RESULT: Theo hình 2 - Kết quả tính toán
    const refrigerantResultTable = report.scope1RefrigerantLeakages.map((rl, idx) => ({
      stt: idx + 1,
      source_name: rl.sourceName || 'Máy lạnh',  // Nguồn phát thải
      recharge_amount: this.formatNumber(rl.rechargeAmount, 2),  // Khối lượng môi chất lạnh (kg/năm)
      gwp: this.formatNumber(rl.gwp, 0),  // GWP của chất làm lạnh
      emission_co2e: this.formatNumber(rl.emissionCo2e, 4),  // Tổng CO2e phát thải (Tấn)
    }));

    // WASTEWATER_SOURCE: Theo hình 3 - Tháng | Ngày làm việc | Nhân viên | Nước thải (m³) | Phát thải (tCO2e)
    const wastewaterSourceTable = report.domesticWastewaterEmissions.map((dw) => ({
      month: dw.month,
      working_days: dw.workingDays,
      employee_count: dw.employeeCount,
      wastewater_volume: this.formatNumber(dw.wastewaterVolume, 2),
      emission_co2e: this.formatNumber(dw.emissionCo2e, 6),
    }));

    // WASTEWATER_RESULT: Theo hình 4 - Kết quả tổng hợp
    const wastewaterResultTable = report.domesticWastewaterEmissions.map((dw) => ({
      month: dw.month,
      working_days: dw.workingDays,
      employee_count: dw.employeeCount,
      wastewater_volume: this.formatNumber(dw.wastewaterVolume, 2),
      emission_co2e: this.formatNumber(dw.emissionCo2e, 4),
    }));

    // ==========================================
    // SECTION 5D: TEXT SUMMARY - Liệt kê nguồn Scope 1
    // ==========================================
    const scope1SummaryText = this.generateScope1SummaryText(
      report.scope1StationaryCombustions,
      report.scope1MobileCombustions,
      report.scope1RefrigerantLeakages,
      report.domesticWastewaterEmissions
    );

    // STATIONARY_SUMMARY: Liệt kê chi tiết nguồn đốt cháy cố định
    const stationarySummaryText = this.generateStationarySummaryText(
      report.scope1StationaryCombustions
    );

    // MOBILE_SUMMARY: Liệt kê chi tiết nguồn đốt cháy di động
    const mobileSummaryText = this.generateMobileSummaryText(
      report.scope1MobileCombustions
    );

    // ==========================================
    // SECTION 6: SCOPE 1 - ĐỐT CHÁY CỐ ĐỊNH
    // ===========================================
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

    // Danh sách loại môi chất lạnh (unique)
    const refrigerantTypesSet = new Set<string>();
    report.scope1RefrigerantLeakages.forEach(rl => {
      if (rl.refrigerantType) {
        refrigerantTypesSet.add(rl.refrigerantType);
      }
    });
    const refrigerantTypesList = Array.from(refrigerantTypesSet).join(', ');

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

    // Tổng thể tích nước thải 12 tháng
    const totalWastewaterVolume12Months = report.domesticWastewaterEmissions.reduce(
      (sum, dw) => sum + Number(dw.wastewaterVolume || 0),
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

    // ELECTRICITY_RESULT: Theo hình 5 - Tháng | Lượng điện | Hệ số | Phát thải
    const electricityResultTable = report.scope2ElectricityEmissions.map((ee) => ({
      month: ee.month,
      electricity_amount: this.formatNumber(ee.electricityAmount, 3),
      ef_co2_per_kwh: this.formatNumber(ee.efCo2PerKwh, 4),
      emission_co2e: this.formatNumber(ee.emissionCo2e, 3),
    }));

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

    // SUMMARY_RESULT: Theo hình 2 - Bảng tổng hợp kết quả
    // Group nhiên liệu theo fuelType từ FuelEmissionFactor
    const stationaryFuelGroups = new Map<string, number>();
    report.scope1StationaryCombustions.forEach((sc) => {
      const fuelType = sc.fuelEmissionFactor?.fuelType || 'Không xác định';
      const current = stationaryFuelGroups.get(fuelType) || 0;
      stationaryFuelGroups.set(fuelType, current + Number(sc.emissionCo2e));
    });

    const mobileFuelGroups = new Map<string, number>();
    report.scope1MobileCombustions.forEach((mc) => {
      const fuelType = mc.fuelEmissionFactor?.fuelType || 'Không xác định';
      const current = mobileFuelGroups.get(fuelType) || 0;
      mobileFuelGroups.set(fuelType, current + Number(mc.emissionCo2e));
    });

    // Tạo bảng summary với đầy đủ structure
    const summaryResultTable = [];
    let sttCounter = 0;

    // Phạm vi 1 - Header row
    summaryResultTable.push({
      stt: '',
      source_name: 'Phạm vi 1',
      emission_co2e: this.formatNumber(totalScope1Co2e, 3),
      percent: this.formatNumber((totalScope1Co2e / grandTotalCo2e) * 100, 2),
    });

    // Nguồn đốt cháy cố định - Category header
    if (totalStationaryCo2e > 0) {
      summaryResultTable.push({
        stt: '',
        source_name: 'Nguồn đốt cháy cố định',
        emission_co2e: this.formatNumber(totalStationaryCo2e, 3),
        percent: this.formatNumber((totalStationaryCo2e / grandTotalCo2e) * 100, 2),
      });

      // Chi tiết từng loại nhiên liệu cố định
      stationaryFuelGroups.forEach((emission, fuelType) => {
        sttCounter++;
        summaryResultTable.push({
          stt: sttCounter.toString(),
          source_name: `- ${fuelType}`,
          emission_co2e: this.formatNumber(emission, 3),
          percent: this.formatNumber((emission / grandTotalCo2e) * 100, 2),
        });
      });
    }

    // Nguồn đốt cháy di động - Category header (nếu có)
    if (totalMobileCo2e > 0) {
      summaryResultTable.push({
        stt: '',
        source_name: 'Nguồn đốt cháy di động',
        emission_co2e: this.formatNumber(totalMobileCo2e, 3),
        percent: this.formatNumber((totalMobileCo2e / grandTotalCo2e) * 100, 2),
      });

      // Chi tiết từng loại nhiên liệu di động
      mobileFuelGroups.forEach((emission, fuelType) => {
        sttCounter++;
        summaryResultTable.push({
          stt: sttCounter.toString(),
          source_name: `- ${fuelType}`,
          emission_co2e: this.formatNumber(emission, 3),
          percent: this.formatNumber((emission / grandTotalCo2e) * 100, 2),
        });
      });
    }

    // Nguồn thải phân tán (rò rỉ) - Category header
    if (totalRefrigerantCo2e > 0) {
      summaryResultTable.push({
        stt: '',
        source_name: 'Nguồn thải phân tán (rò rỉ)',
        emission_co2e: this.formatNumber(totalRefrigerantCo2e, 3),
        percent: this.formatNumber((totalRefrigerantCo2e / grandTotalCo2e) * 100, 2),
      });

      // Group refrigerants by type
      const refrigerantGroups = new Map<string, number>();
      report.scope1RefrigerantLeakages.forEach((rl) => {
        const type = rl.refrigerantType || 'Không xác định';
        const current = refrigerantGroups.get(type) || 0;
        refrigerantGroups.set(type, current + Number(rl.emissionCo2e || 0));
      });

      refrigerantGroups.forEach((emission, type) => {
        sttCounter++;
        summaryResultTable.push({
          stt: sttCounter.toString(),
          source_name: `- Rò rỉ môi chất làm lạnh (${type})`,
          emission_co2e: this.formatNumber(emission, 3),
          percent: this.formatNumber((emission / grandTotalCo2e) * 100, 2),
        });
      });
    }

    // Phát thải từ nước thải sinh hoạt - Category header
    if (totalWastewaterCo2e > 0) {
      summaryResultTable.push({
        stt: '',
        source_name: 'Phát thải từ nước thải sinh hoạt',
        emission_co2e: this.formatNumber(totalWastewaterCo2e, 4),
        percent: this.formatNumber((totalWastewaterCo2e / grandTotalCo2e) * 100, 2),
      });

      sttCounter++;
      summaryResultTable.push({
        stt: sttCounter.toString(),
        source_name: '- Nước thải sinh hoạt',
        emission_co2e: this.formatNumber(totalWastewaterCo2e, 4),
        percent: this.formatNumber((totalWastewaterCo2e / grandTotalCo2e) * 100, 2),
      });
    }

    // Phạm vi 2 - Header row
    summaryResultTable.push({
      stt: '',
      source_name: 'Phạm vi 2',
      emission_co2e: this.formatNumber(totalScope2Co2e, 3),
      percent: this.formatNumber((totalScope2Co2e / grandTotalCo2e) * 100, 2),
    });

    sttCounter++;
    summaryResultTable.push({
      stt: sttCounter.toString(),
      source_name: '- Điện lưới quốc gia',
      emission_co2e: this.formatNumber(totalScope2Co2e, 3),
      percent: this.formatNumber((totalScope2Co2e / grandTotalCo2e) * 100, 2),
    });

    // Phạm vi 3 - Header row (nếu có)
    if (totalScope3Co2e > 0) {
      summaryResultTable.push({
        stt: '',
        source_name: 'Phạm vi 3',
        emission_co2e: this.formatNumber(totalScope3Co2e, 3),
        percent: this.formatNumber((totalScope3Co2e / grandTotalCo2e) * 100, 2),
      });

      // Group Scope3 by category
      const scope3CategoryGroups = new Map<string, number>();
      report.scope3IndirectEmissions.forEach((s3) => {
        const categoryLabel = this.getScope3CategoryLabel(s3.category);
        const current = scope3CategoryGroups.get(categoryLabel) || 0;
        scope3CategoryGroups.set(categoryLabel, current + Number(s3.emissionValue));
      });

      // Chi tiết từng category Scope 3
      scope3CategoryGroups.forEach((emission, categoryLabel) => {
        sttCounter++;
        summaryResultTable.push({
          stt: sttCounter.toString(),
          source_name: `- ${categoryLabel}`,
          emission_co2e: this.formatNumber(emission, 3),
          percent: this.formatNumber((emission / grandTotalCo2e) * 100, 2),
        });
      });
    }

    // Tổng phát thải (1 + 2 + 3)
    summaryResultTable.push({
      stt: '',
      source_name: 'Tổng phát thải (1 + 2 + 3)',
      emission_co2e: this.formatNumber(grandTotalCo2e, 1),
      percent: '100%',
    });

    // ==========================================
    // SECTION 13: ĐÁNH GIÁ ĐỘ KHÔNG CHẮC CHẮN
    // ==========================================
    // UNCERTAINTY: Theo hình 7 - Hạng mục | Phương pháp | Điểm M | Loại hệ số | Điểm F | P | % KNK | U
    // Lấy dữ liệu trực tiếp từ reportUncertaintyItems đã tính toán và lưu trong DB
    
    // Build uncertainty items từ reportUncertaintyItems (đã có sẵn trong DB)
    const uncertaintyItems = report.reportUncertaintyItems
      .sort((a, b) => Number(a.id) - Number(b.id))  // Sort by ID to maintain order
      .map((ui, idx) => {
        return {
          ui_stt: idx + 1,
          ui_item_name: ui.fuelName,
          ui_method: ui.mMethod?.description || ui.statisticalMethod || 'Tự thống kê (qua hóa đơn, ghi chép)',
          ui_m_score: ui.mScore || 3,
          ui_factor_source: ui.fSource?.description || ui.emissionFactorSource || 'Hệ số phát thải có điều chỉnh theo đặc thù của Quốc gia, khu vực',
          ui_f_score: ui.fScore || 3,
          ui_p_score: this.formatNumber(Number(ui.pScore) || 3, 2),
          ui_share_percent_k: this.formatNumber(Number(ui.sharePercentK), 1),
          ui_u_score: this.formatUScore(Number(ui.uScore) || 0),
        };
      });

    // Tính tổng U score từ các items (từ DB)
    const totalUScore = report.reportUncertaintyItems.reduce(
      (sum, ui) => sum + Number(ui.uScore),
      0
    );

    // Tính điểm trung bình U
    const averageUScore = uncertaintyItems.length > 0 ? totalUScore / uncertaintyItems.length : 0;

    const uncertaintySummary = {
      total_u_score: this.formatNumber(totalUScore, 2),
      average_u_score: this.formatNumber(averageUScore, 2),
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

      // Section 4a: Product Outputs
      product_outputs: productOutputList,
      product_output_count: productOutputList.length,
      product_names_list: productNamesList,

      // Section 4b: Carbon Sinks
      carbon_sinks: carbonSinkList,
      carbon_sink_count: carbonSinkList.length,
      total_carbon_absorption: this.formatNumber(totalCarbonAbsorption, 2),
      carbon_sink_area_ha: this.formatNumber(totalCarbonSinkArea, 2),
      carbon_sink_absorption_factor: this.formatNumber(avgAbsorptionFactor, 2),

      // Section 4c: Fuel Consumption Summary Table
      fuel_consumption_summary: fuelConsumptionSummary,
      total_electricity_consumption: this.formatNumber(totalElectricityConsumption, 0),
      total_wastewater_volume: this.formatNumber(totalWastewaterVolume, 0),

      // Section 4d: Fuel Breakdown (Dynamic Columns)
      fuel_breakdown_columns: fuelBreakdownColumns,
      fuel_breakdown_data_source: fuelBreakdownDataSource,

      // Section 4e: Fuel Tables - Chi tiết phát thải theo loại nhiên liệu
      stationary_fuel_tables: stationaryFuelTables,
      mobile_fuel_tables: mobileFuelTables,
      stationary_fuel_count: stationaryFuelTables.length,
      mobile_fuel_count: mobileFuelTables.length,

      // Section 5: Emission Scopes
      emission_scopes: emissionScopes,
      scope1_sources: scope1Sources,
      scope2_sources: scope2Sources,
      scope3_sources: scope3Sources,
      scope1_source_count: scope1Sources.length,
      scope2_source_count: scope2Sources.length,
      scope3_source_count: scope3Sources.length,

      // Section 5B: GHG Detail with gas type markers
      ghg_detail_scope1: ghgDetailScope1,
      ghg_detail_scope2: ghgDetailScope2,
      ghg_detail_scope3: ghgDetailScope3,

      // Section 5C: Simple 2-column sub-tables for each category
      stationary_source_table: stationarySourceTable,
      mobile_source_table: mobileSourceTable,
      refrigerant_source_table: refrigerantSourceTable,
      refrigerant_result_table: refrigerantResultTable,
      wastewater_source_table: wastewaterSourceTable,
      wastewater_result_table: wastewaterResultTable,

      // Section 5D: Text summary for Scope 1 sources
      scope1_summary_text: scope1SummaryText,
      stationary_summary_text: stationarySummaryText,
      mobile_summary_text: mobileSummaryText,

      // Section 6-9: Scope 1 Details
      stationary_combustions: stationaryCombustions,
      stationary_combustion_count: stationaryCombustions.length,
      mobile_combustions: mobileCombustions,
      mobile_combustion_count: mobileCombustions.length,
      refrigerant_leakages: refrigerantLeakages,
      refrigerant_leakage_count: refrigerantLeakages.length,
      refrigerant_types_list: refrigerantTypesList,
      wastewater_emissions: wastewaterEmissions,
      wastewater_emission_count: wastewaterEmissions.length,
      total_wastewater_volume_12months: this.formatNumber(totalWastewaterVolume12Months, 2),

      // Section 10: Scope 2
      electricity_emissions: electricityEmissions,
      electricity_emission_count: electricityEmissions.length,
      electricity_result_table: electricityResultTable,

      // Section 11: Scope 3
      scope3_emissions: scope3Emissions,
      scope3_emission_count: scope3Emissions.length,
      ...scope3ByCategory,

      // Section 12: Summary
      ...emissionSummary,
      summary_result_table: summaryResultTable,

      // Section 13: Uncertainty
      uncertainty_items: uncertaintyItems,
      uncertainty_item_count: uncertaintyItems.length,
      ...uncertaintySummary,
    };
  }

  /**
   * Extract fuel type based on category and source name
   */
  private extractFuelType(category: string, sourceName: string | null): string {
    if (!sourceName) return '';

    // For refrigerant categories, return the refrigerant type (R23, R410A, etc.)
    if (category.includes('refrigerant') || category.includes('fugitive')) {
      return sourceName;
    }

    // For combustion categories, return fuel name
    if (category.includes('stationary') || category.includes('mobile')) {
      return sourceName;
    }

    // For wastewater
    if (category.includes('wastewater')) {
      return sourceName;
    }

    // Default: return source name
    return sourceName;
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
      CAT3_TRANSPORT: 'Dịch vụ vận tải',
      CAT4_EXTERNAL_USE: 'Sử dụng sản phẩm bên ngoài',
      CAT5_ORG_PRODUCTS: 'Sử dụng sản phẩm của tổ chức',
      CAT6_OTHER: 'Các nguồn khác',
    };
    return labels[category] || category;
  }

  private getUncertaintyLevel(uScore: number): string {
    if (uScore <= 5) return 'Rất tốt (Level 1)';
    if (uScore <= 10) return 'Tốt (Level 2)';
    if (uScore <= 20) return 'Trung bình (Level 3)';
    return 'Kém (Level 4)';
  }

  /**
   * Tạo text summary liệt kê các nguồn Scope 1
   * Ví dụ: "Xăng A95, dầu DO, LPG (nhiên liệu đốt sử dụng cho nguồn đốt cố định và nguồn đốt di động).
   *         Môi chất lạnh.
   *         Nước thải (phát thải CH4) từ xử lý nước thải."
   */
  private generateScope1SummaryText(
    stationaryCombustions: any[],
    mobileCombustions: any[],
    refrigerantLeakages: any[],
    wastewaterEmissions: any[]
  ): string {
    const lines: string[] = [];

    // 1. Thu thập nhiên liệu từ đốt cháy cố định và di động
    const fuelTypes = new Set<string>();
    stationaryCombustions.forEach(sc => {
      if (sc.fuelEmissionFactor?.fuelType) {
        fuelTypes.add(sc.fuelEmissionFactor.fuelType);
      }
    });
    mobileCombustions.forEach(mc => {
      if (mc.fuelEmissionFactor?.fuelType) {
        fuelTypes.add(mc.fuelEmissionFactor.fuelType);
      }
    });

    if (fuelTypes.size > 0) {
      const fuelList = Array.from(fuelTypes).join(', ');
      lines.push(`${fuelList} (nhiên liệu đốt sử dụng cho nguồn đốt cố định và nguồn đốt di động).`);
    }

    // 2. Môi chất lạnh
    if (refrigerantLeakages.length > 0) {
      lines.push('Môi chất lạnh.');
    }

    // 3. Nước thải
    if (wastewaterEmissions.length > 0) {
      lines.push('Nước thải (phát thải CH₄) từ xử lý nước thải.');
    }

    return lines.join('\n');
  }

  /**
   * Tạo text chi tiết cho nguồn đốt cháy cố định
   * Group theo fuel type và liệt kê mục đích sử dụng
   * Ví dụ: "- Dầu DO sử dụng cho sản xuất (lò hơi), máy bơm chữa cháy và máy phát điện."
   */
  private generateStationarySummaryText(stationaryCombustions: any[]): string {
    // Group theo fuel type
    const fuelGroups = new Map<string, Set<string>>();
    
    stationaryCombustions.forEach(sc => {
      const fuelType = sc.fuelEmissionFactor?.fuelType || 'Không xác định';
      const purpose = sc.dataSource || sc.sourceName || 'hoạt động chung';
      
      if (!fuelGroups.has(fuelType)) {
        fuelGroups.set(fuelType, new Set());
      }
      fuelGroups.get(fuelType)!.add(purpose);
    });

    // Tạo text cho từng fuel type
    const lines: string[] = [];
    fuelGroups.forEach((purposes, fuelType) => {
      const purposeList = Array.from(purposes).join(', ');
      lines.push(`- ${fuelType} sử dụng cho ${purposeList}.`);
    });

    return lines.join('\n');
  }

  /**
   * Tạo text chi tiết cho nguồn đốt cháy di động
   * Ví dụ: "- Xăng sử dụng cho vận chuyển."
   */
  private generateMobileSummaryText(mobileCombustions: any[]): string {
    // Group theo fuel type
    const fuelGroups = new Map<string, Set<string>>();
    
    mobileCombustions.forEach(mc => {
      const fuelType = mc.fuelEmissionFactor?.fuelType || 'Không xác định';
      const purpose = mc.dataSource || mc.sourceName || 'vận chuyển';
      
      if (!fuelGroups.has(fuelType)) {
        fuelGroups.set(fuelType, new Set());
      }
      fuelGroups.get(fuelType)!.add(purpose);
    });

    // Tạo text cho từng fuel type
    const lines: string[] = [];
    fuelGroups.forEach((purposes, fuelType) => {
      const purposeList = Array.from(purposes).join(', ');
      lines.push(`- ${fuelType} sử dụng cho ${purposeList}.`);
    });

    return lines.join('\n');
  }

  /**
   * Dịch refrigerantType từ mã code sang description đầy đủ
   */
  private getRefrigerantLabel(refrigerantType: string): string {
    const labels: Record<string, string> = {
      'R22': 'R-22',
      'R32': 'R-32',
      'R134a': 'R-134a',
      'R(134a)': 'R-134a',
      'R410A': 'R-410A',
      'R404A': 'R-404A',
      'R407C': 'R-407C',
      'R23': 'R-23',
      'R123': 'R-123',
      'R125': 'R-125',
      'R143a': 'R-143a',
      'R(143a)': 'R-143a',
      'R41': 'R-41',
      'R152A': 'R-152A',
      'CO2': 'CO₂',
    };
    return labels[refrigerantType] || refrigerantType;
  }

  /**
   * Dịch sourceName từ mã code sang tiếng Việt
   */
  private getSourceNameLabel(sourceName: string | null): string {
    if (!sourceName) return '(Không có)';
    
    const labels: Record<string, string> = {
      // Nhiên liệu đốt cháy
      'diesel': 'Dầu diesel (DO)',
      'gasoline': 'Xăng',
      'lpg': 'Gas LPG',
      'natural-gas': 'Khí tự nhiên',
      'coal': 'Than đá',
      'biomass': 'Sinh khối',
      'fuel-oil': 'Dầu FO',
      
      // Môi chất lạnh
      'R22': 'R22',
      'R32': 'R32',
      'R134a': 'R134a',
      'R410A': 'R410A',
      'R404A': 'R404A',
      'R407C': 'R407C',
      
      // Điện
      'electricity': 'Điện lưới quốc gia',
      'grid-electricity': 'Điện lưới quốc gia',
      
      // Nước thải
      'domestic-wastewater': 'Nước thải sinh hoạt',
      'wastewater': 'Nước thải',
      
      // Category labels (nếu sourceName lưu category)
      'stationary-combustion': 'Đốt cháy cố định',
      'mobile-combustion': 'Đốt cháy di động',
      'fugitive': 'Rò rỉ môi chất lạnh',
      'transportation-services': 'Dịch vụ vận tải',
      'org-products': 'Sử dụng sản phẩm của tổ chức',
      'external-products': 'Sử dụng sản phẩm bên ngoài',
      'other-sources': 'Các nguồn khác',
    };
    
    // Nếu có mapping, dùng mapping
    if (labels[sourceName.toLowerCase()]) {
      return labels[sourceName.toLowerCase()];
    }
    
    // Nếu không có, trả về sourceName gốc (có thể đã là tiếng Việt)
    return sourceName;
  }

  /**
   * Format U score theo quy tắc:
   * - Nếu U < 0.01: hiển thị 0.0
   * - Nếu U >= 0.01: làm tròn 1 chữ số thập phân
   */
  private formatUScore(uScore: number): string {
    if (uScore < 0.01) {
      return '0.0';
    }
    return uScore.toFixed(1);
  }
}
