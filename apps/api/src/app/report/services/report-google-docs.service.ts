import { Injectable, Logger } from '@nestjs/common';
import { GoogleDocsService } from './google-docs.service';
import { ReportGeneratorService } from './report-generator.service';

@Injectable()
export class ReportGoogleDocsService {
  private readonly logger = new Logger(ReportGoogleDocsService.name);

  constructor(
    private readonly googleDocsService: GoogleDocsService,
    private readonly reportGeneratorService: ReportGeneratorService
  ) {}

  /**
   * Generate complete Google Docs report and export as PDF
   */
  async generateGoogleDocsReport(
    ghgReportId: number,
    format: 'pdf' | 'docx' = 'pdf'
  ): Promise<{ fileId: string; downloadUrl: string; format: string }> {
    try {
      this.logger.log(`=== START GENERATING GOOGLE DOCS REPORT ===`);
      this.logger.log(`Report ID: ${ghgReportId}, Format: ${format}`);

      // 1. Fetch data
      this.logger.log('Step 1: Fetching report data...');
      const reportData = await this.reportGeneratorService.generateReportData(ghgReportId);
      this.logger.log('✅ Data fetched');

      // 2. Copy template
      this.logger.log('Step 2: Copying template...');
      const templateDocId = process.env.GOOGLE_DOCS_TEMPLATE_ID;
      const outputFolderId = process.env.GOOGLE_DRIVE_OUTPUT_FOLDER_ID;

      if (!templateDocId || !outputFolderId) {
        throw new Error('Missing GOOGLE_DOCS_TEMPLATE_ID or GOOGLE_DRIVE_OUTPUT_FOLDER_ID');
      }

      const newDocId = await this.googleDocsService.copyTemplate(
        templateDocId,
        reportData.facility_name,
        reportData.report_year,
        outputFolderId
      );
      this.logger.log(`✅ Template copied: ${newDocId}`);

      // 3. Replace simple placeholders
      this.logger.log('Step 3: Replacing placeholders...');
      await this.replacePlaceholders(newDocId, reportData);
      this.logger.log('✅ Placeholders replaced');

      // 4. Insert tables
      this.logger.log('Step 4: Inserting tables...');
      await this.insertAllTables(newDocId, reportData);
      this.logger.log('✅ Tables inserted');

      // 5. Insert images
      this.logger.log('Step 5: Inserting images...');
      await this.insertAllImages(newDocId, reportData);
      this.logger.log('✅ Images inserted');

      // 6. Export as PDF or DOCX
      this.logger.log(`Step 6: Exporting as ${format.toUpperCase()}...`);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      const fileName = `BaoCao_KNK_${reportData.facility_name}_${reportData.report_year}_${timestamp}`;

      let exportResult: { fileId: string; downloadUrl: string };

      if (format === 'pdf') {
        exportResult = await this.googleDocsService.exportDocAsPDF(
          newDocId,
          fileName,
          outputFolderId
        );
      } else {
        exportResult = await this.googleDocsService.exportDocAsDOCX(
          newDocId,
          fileName,
          outputFolderId
        );
      }

      this.logger.log(`✅ ${format.toUpperCase()} exported`);

      // 7. Delete temporary Google Doc
      this.logger.log('Step 7: Cleaning up temporary document...');
      await this.googleDocsService.deleteDocument(newDocId);
      this.logger.log('✅ Temporary document deleted');

      this.logger.log('=== REPORT GENERATION COMPLETED ===');
      this.logger.log(`Download URL: ${exportResult.downloadUrl}`);

      return {
        ...exportResult,
        format,
      };
    } catch (error) {
      this.logger.error('❌ Failed to generate report:', error.message);
      this.logger.error(error.stack);
      throw error;
    }
  }

  /**
   * Replace all simple placeholders
   */
  private async replacePlaceholders(docId: string, data: any): Promise<void> {
    const placeholders = {
      // Metadata
      generated_at: this.formatDateTime(new Date()),
      generated_date: this.formatDate(new Date()),
      current_year: new Date().getFullYear(),

      // Company
      company_name: data.company_name,
      company_sector: data.company_sector,
      company_address: data.company_address,
      company_city: data.company_city,
      company_country: data.company_country,

      // Facility
      facility_name: data.facility_name,
      facility_capacity: data.facility_capacity,
      facility_address: data.facility_address,
      facility_business_license: data.facility_business_license,

      // Report
      report_year: data.report_year,
      report_period_start: data.report_period_start,
      report_period_end: data.report_period_end,
      report_control_method: data.report_control_method,
      report_description: data.report_description,

      // Legal Rep
      rep_full_name: data.rep_full_name,
      rep_date_of_birth: data.rep_date_of_birth,
      rep_nationality: data.rep_nationality,
      rep_position_title: data.rep_position_title,
      rep_contact_address: data.rep_contact_address,
      rep_phone: data.rep_phone,
      rep_email: data.rep_email,

      // Counts
      equipment_count: data.equipment_count,
      production_process_count: data.production_process_count,
      wastewater_process_count: data.wastewater_process_count,
      construction_item_count: data.construction_item_count,

      // Geographic Boundary
      boundary_east: data.boundary_east,
      boundary_west: data.boundary_west,
      boundary_south: data.boundary_south,
      boundary_north: data.boundary_north,

      // Scale
      scale_facility_area_m2: data.scale_facility_area_m2,
      scale_boundary_method: data.scale_boundary_method,
      scale_project_location: data.scale_project_location,
      scale_emission_boundary_desc: data.scale_emission_boundary_desc,
      scale_labor_count: data.scale_labor_count,
      scale_work_hours_per_shift: data.scale_work_hours_per_shift,
      scale_shifts_per_day: data.scale_shifts_per_day,
      scale_working_days_per_month: data.scale_working_days_per_month,
      scale_design_capacity: data.scale_design_capacity,
      scale_initial_capital: data.scale_initial_capital,

      // Emission source counts
      scope1_source_count: data.scope1_source_count,
      scope2_source_count: data.scope2_source_count,
      scope3_source_count: data.scope3_source_count,

      // Emission counts
      stationary_combustion_count: data.stationary_combustion_count,
      mobile_combustion_count: data.mobile_combustion_count,
      refrigerant_leakage_count: data.refrigerant_leakage_count,
      wastewater_emission_count: data.wastewater_emission_count,
      electricity_emission_count: data.electricity_emission_count,
      scope3_emission_count: data.scope3_emission_count,

      // Totals
      total_stationary_co2e: data.total_stationary_co2e,
      total_mobile_co2e: data.total_mobile_co2e,
      total_refrigerant_co2e: data.total_refrigerant_co2e,
      total_wastewater_co2e: data.total_wastewater_co2e,
      total_scope1_co2e: data.total_scope1_co2e,
      scope1_percent: data.scope1_percent,
      total_electricity_kwh: data.total_electricity_kwh,
      total_scope2_co2e: data.total_scope2_co2e,
      scope2_percent: data.scope2_percent,
      total_scope3_co2e: data.total_scope3_co2e,
      scope3_percent: data.scope3_percent,
      grand_total_co2e: data.grand_total_co2e,

      // Uncertainty
      uncertainty_item_count: data.uncertainty_item_count,
      total_u_score: data.total_u_score,
      uncertainty_level: data.uncertainty_level,
      total_construction_area: data.total_construction_area,
    };

    await this.googleDocsService.replacePlaceholders(docId, placeholders);
  }

  /**
   * Insert all tables
   */
  private async insertAllTables(docId: string, data: any): Promise<void> {
    // Equipment
    if (data.equipment_list && data.equipment_list.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:EQUIPMENT}}',
        ['STT', 'Tên thiết bị', 'Nhãn hiệu', 'Công suất', 'Nhiên liệu', 'Số lượng', 'Ghi chú'],
        data.equipment_list.map((eq) => [
          eq.eq_stt,
          eq.eq_name,
          eq.eq_brand,
          eq.eq_capacity,
          eq.eq_fuel_type,
          eq.eq_quantity,
          eq.eq_notes,
        ])
      );
    }

    // Construction Items
    if (data.construction_items && data.construction_items.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:CONSTRUCTION_ITEMS}}',
        ['STT', 'Hạng mục công trình', 'Diện tích (m²)', 'Tỷ lệ (%)', 'Ghi chú'],
        data.construction_items.map((ci) => [
          ci.ci_stt,
          ci.ci_name,
          ci.ci_area_m2,
          ci.ci_area_percent,
          ci.ci_notes,
        ])
      );
    }

    // Emission Sources (Grouped)
    const emissionGroups = [];
    if (data.scope1_sources && data.scope1_sources.length > 0) {
      emissionGroups.push({
        header: 'Phạm vi 1 (phát thải KNK trực tiếp)',
        rows: data.scope1_sources.map((s) => [
          s.es_category,
          s.es_source_name,
          s.es_activity,
          s.es_ghg_emitted,
        ]),
      });
    }
    if (data.scope2_sources && data.scope2_sources.length > 0) {
      emissionGroups.push({
        header: 'Phạm vi 2 (phát thải từ năng lượng gián tiếp)',
        rows: data.scope2_sources.map((s) => [
          s.es_category,
          s.es_source_name,
          s.es_activity,
          s.es_ghg_emitted,
        ]),
      });
    }
    if (data.scope3_sources && data.scope3_sources.length > 0) {
      emissionGroups.push({
        header: 'Phạm vi 3 (phát thải gián tiếp khác)',
        rows: data.scope3_sources.map((s) => [
          s.es_category,
          s.es_source_name,
          s.es_activity,
          s.es_ghg_emitted,
        ]),
      });
    }
    if (emissionGroups.length > 0) {
      await this.googleDocsService.insertGroupedTable(
        docId,
        '{{TABLE:EMISSION_SOURCES}}',
        emissionGroups
      );
    }

    // Stationary Combustion
    if (data.stationary_combustions && data.stationary_combustions.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:STATIONARY_COMBUSTION}}',
        [
          'STT',
          'Loại NL',
          'Lượng',
          'Đơn vị',
          'Nguồn DL',
          'B',
          'D',
          'F1',
          'F2',
          'F3',
          'GWP CH₄',
          'GWP N₂O',
          'C',
          'E',
          'G1',
          'G2',
          'G3',
          'G',
        ],
        data.stationary_combustions.map((sc) => [
          sc.sc_stt,
          sc.sc_fuel_type,
          sc.sc_amount,
          sc.sc_unit,
          sc.sc_data_source,
          sc.sc_density,
          sc.sc_nvc,
          sc.sc_ef_co2,
          sc.sc_ef_ch4,
          sc.sc_ef_n2o,
          sc.sc_gwp_ch4,
          sc.sc_gwp_n2o,
          sc.sc_mass,
          sc.sc_energy_consumed,
          sc.sc_emission_co2,
          sc.sc_emission_ch4,
          sc.sc_emission_n2o,
          sc.sc_emission_co2e,
        ])
      );
    }

    // Mobile Combustion
    if (data.mobile_combustions && data.mobile_combustions.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:MOBILE_COMBUSTION}}',
        [
          'STT',
          'Loại NL',
          'Lượng',
          'Đơn vị',
          'Nguồn DL',
          'B',
          'D',
          'F1',
          'F2',
          'F3',
          'GWP CH₄',
          'GWP N₂O',
          'C',
          'E',
          'G1',
          'G2',
          'G3',
          'G',
        ],
        data.mobile_combustions.map((mc) => [
          mc.mc_stt,
          mc.mc_fuel_type,
          mc.mc_amount,
          mc.mc_unit,
          mc.mc_data_source,
          mc.mc_density,
          mc.mc_nvc,
          mc.mc_ef_co2,
          mc.mc_ef_ch4,
          mc.mc_ef_n2o,
          mc.mc_gwp_ch4,
          mc.mc_gwp_n2o,
          mc.mc_mass,
          mc.mc_energy_consumed,
          mc.mc_emission_co2,
          mc.mc_emission_ch4,
          mc.mc_emission_n2o,
          mc.mc_emission_co2e,
        ])
      );
    }

    // Refrigerant Leakage
    if (data.refrigerant_leakages && data.refrigerant_leakages.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:REFRIGERANT_LEAKAGE}}',
        [
          'STT',
          'Tháng',
          'Nguồn phát tán',
          'Loại môi chất',
          'Lượng nạp (kg)',
          'Số thiết bị',
          'Nguồn DL',
          'GWP',
          'HSCD',
          'Phát thải (tCO₂e)',
        ],
        data.refrigerant_leakages.map((rl) => [
          rl.rl_stt,
          rl.rl_month,
          rl.rl_source_name,
          rl.rl_refrigerant_type,
          rl.rl_recharge_amount,
          rl.rl_equipment_count,
          rl.rl_data_source,
          rl.rl_gwp,
          rl.rl_hscd,
          rl.rl_emission_co2e,
        ])
      );
    }

    // Wastewater Emission
    if (data.wastewater_emissions && data.wastewater_emissions.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:WASTEWATER_EMISSION}}',
        [
          'STT',
          'Tháng',
          'Ngày LV',
          'Số NV',
          'Nguồn DL',
          'Nước/người/ngày',
          'Hệ số',
          'Thể tích NT',
          'Phát thải',
        ],
        data.wastewater_emissions.map((dw) => [
          dw.dw_stt,
          dw.dw_month,
          dw.dw_working_days,
          dw.dw_employee_count,
          dw.dw_data_source,
          dw.dw_water_per_emp_day,
          dw.dw_ef_co2e_per_m3,
          dw.dw_wastewater_volume,
          dw.dw_emission_co2e,
        ])
      );
    }

    // Electricity Emission
    if (data.electricity_emissions && data.electricity_emissions.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:ELECTRICITY_EMISSION}}',
        ['STT', 'Tháng', 'Lượng điện (kWh)', 'Đơn vị', 'Nguồn DL', 'Hệ số', 'Phát thải (tCO₂e)'],
        data.electricity_emissions.map((ee) => [
          ee.ee_stt,
          ee.ee_month,
          ee.ee_electricity_amount,
          ee.ee_unit,
          ee.ee_data_source,
          ee.ee_ef_co2_per_kwh,
          ee.ee_emission_co2e,
        ])
      );
    }

    // Scope 3
    if (data.scope3_emissions && data.scope3_emissions.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:SCOPE3_EMISSION}}',
        ['STT', 'Category', 'Mô tả hạng mục', 'Giá trị phát thải', 'Đơn vị'],
        data.scope3_emissions.map((s3) => [
          s3.s3_stt,
          s3.s3_category,
          s3.s3_item_name,
          s3.s3_emission_value,
          s3.s3_unit,
        ])
      );
    }

    // Uncertainty
    if (data.uncertainty_items && data.uncertainty_items.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:UNCERTAINTY}}',
        [
          'STT',
          'Tên NL',
          'Loại phát thải',
          'Phương pháp TK',
          'Nguồn hệ số',
          'M',
          'Mô tả M',
          'F',
          'Mô tả F',
          'P',
          'K(%)',
          'U',
        ],
        data.uncertainty_items.map((ui) => [
          ui.ui_stt,
          ui.ui_fuel_name,
          ui.ui_emission_category,
          ui.ui_statistical_method,
          ui.ui_emission_factor_source,
          ui.ui_m_score,
          ui.ui_m_method_desc,
          ui.ui_f_score,
          ui.ui_f_source_desc,
          ui.ui_p_score,
          ui.ui_share_percent_k,
          ui.ui_u_score,
        ])
      );
    }
  }

  /**
   * Insert all images
   */
  private async insertAllImages(docId: string, data: any): Promise<void> {
    // Org Chart
    if (data.scale_org_chart_url) {
      await this.googleDocsService.insertImageAtMarker(
        docId,
        '{{IMAGE:ORG_CHART}}',
        data.scale_org_chart_url
      );
    }

    // Production Process Images
    if (data.production_processes) {
      for (let i = 0; i < data.production_processes.length; i++) {
        const process = data.production_processes[i];
        if (process.prod_image_url) {
          await this.googleDocsService.insertImageAtMarker(
            docId,
            `{{IMAGE:PRODUCTION_PROCESS_${i}}}`,
            process.prod_image_url
          );
        }
      }
    }

    // Wastewater Process Images
    if (data.wastewater_processes) {
      for (let i = 0; i < data.wastewater_processes.length; i++) {
        const process = data.wastewater_processes[i];
        if (process.ww_image_url) {
          await this.googleDocsService.insertImageAtMarker(
            docId,
            `{{IMAGE:WASTEWATER_PROCESS_${i}}}`,
            process.ww_image_url
          );
        }
      }
    }
  }

  /**
   * Format date helper
   */
  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  }

  /**
   * Format datetime helper
   */
  private formatDateTime(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
}
