import { Injectable, Logger } from '@nestjs/common';
import { GoogleDocsService } from './google-docs.service';
import { ReportGeneratorService } from './report-generator.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ReportProgressService } from './report-progress.service';

// Total steps for progress tracking (used for logging)
export const TOTAL_STEPS = 9;

@Injectable()
export class ReportGoogleDocsService {
  private readonly logger = new Logger(ReportGoogleDocsService.name);

  constructor(
    private readonly googleDocsService: GoogleDocsService,
    private readonly reportGeneratorService: ReportGeneratorService,
    private readonly prisma: PrismaService,
    private readonly progressService: ReportProgressService
  ) {}

  /**
   * Generate complete Google Docs report (no PDF export, keep editable Doc)
   * Returns the Google Doc URL for user to edit directly
   * 
   * @param ghgReportId - Report ID
   * @param userEmail - User email for permissions
   * @param emitProgress - Whether to emit SSE progress events (default: false for backward compatibility)
   */
  async generateGoogleDocsReport(
    ghgReportId: number,
    userEmail?: string,
    emitProgress = false
  ): Promise<{ fileId: string; googleDocsUrl: string; editUrl: string }> {
    const reportProgress = (step: number, message: string) => {
      this.logger.log(`Step ${step}/${TOTAL_STEPS}: ${message}`);
      
      // Emit SSE progress event if enabled
      if (emitProgress) {
        this.progressService.emitProgress(ghgReportId, {
          step,
          totalSteps: TOTAL_STEPS,
          message,
          completed: false
        });
      }
    };

    try {
      this.logger.log(`=== START GENERATING GOOGLE DOCS REPORT ===`);
      this.logger.log(`Report ID: ${ghgReportId}, User Email: ${userEmail || 'N/A'}`);

      // 1. Fetch data
      reportProgress(1, 'Đang lấy dữ liệu báo cáo...');
      const reportData = await this.reportGeneratorService.generateReportData(ghgReportId);
      this.logger.log('✅ Data fetched');

      // 2. Create folder hierarchy: Company > Facility > Report Year
      reportProgress(2, 'Đang tạo cấu trúc thư mục...');
      const rootFolderId = process.env.GOOGLE_DRIVE_OUTPUT_FOLDER_ID;
      const templateDocId = process.env.GOOGLE_DOCS_TEMPLATE_ID;

      if (!templateDocId || !rootFolderId) {
        throw new Error('Missing GOOGLE_DOCS_TEMPLATE_ID or GOOGLE_DRIVE_OUTPUT_FOLDER_ID');
      }

      const targetFolderId = await this.googleDocsService.getOrCreateReportFolder(
        rootFolderId,
        reportData.company_name,
        reportData.facility_name,
        reportData.report_year
      );
      this.logger.log(`✅ Folder hierarchy created: ${targetFolderId}`);

      // 3. Copy template to target folder
      reportProgress(3, 'Đang sao chép template...');
      const newDocId = await this.googleDocsService.copyTemplate(
        templateDocId,
        reportData.facility_name,
        reportData.report_year,
        targetFolderId
      );
      this.logger.log(`✅ Template copied: ${newDocId}`);

      // 4. Replace simple placeholders
      reportProgress(4, 'Đang thay thế nội dung...');
      await this.replacePlaceholders(newDocId, reportData);
      this.logger.log('✅ Placeholders replaced');

      // 5. Replace content sections (Production & Wastewater)
      reportProgress(5, 'Đang xử lý quy trình sản xuất...');
      await this.replaceContentSections(newDocId, reportData);
      this.logger.log('✅ Content sections replaced');

      // 6. Insert tables
      reportProgress(6, 'Đang chèn bảng biểu...');
      await this.insertAllTables(newDocId, reportData);
      this.logger.log('✅ Tables inserted');

      // 7. Cleanup remaining table placeholders
      reportProgress(7, 'Đang dọn dẹp placeholders...');
      await this.cleanupRemainingPlaceholders(newDocId);
      this.logger.log('✅ Placeholders cleaned up');

      // 8. Insert images (upload to the same year folder)
      reportProgress(8, 'Đang xử lý hình ảnh...');
      await this.insertAllImages(newDocId, reportData, targetFolderId);
      this.logger.log('✅ Images inserted');

      // Build URLs
      const googleDocsUrl = `https://docs.google.com/document/d/${newDocId}/edit`;
      const editUrl = googleDocsUrl;

      // 9. Grant edit permission to user and save to DB
      reportProgress(9, 'Đang cấp quyền và lưu báo cáo...');
      
      // Grant editor permission to user if email provided
      let permissionGranted = true;
      if (userEmail) {
        try {
          const granted = await this.googleDocsService.grantEditorPermission(newDocId, userEmail);
          permissionGranted = !!granted;

          if (permissionGranted) {
            this.logger.log(`✅ Editor permission granted to: ${userEmail}`);
          } else {
            this.logger.warn(`⚠️ Could not grant per-user editor permission to ${userEmail}. Fallback may have been applied or permission was blocked.`);
            // Emit progress warning for client visibility
            if (emitProgress) {
              this.progressService.emitProgress(ghgReportId, {
                step: TOTAL_STEPS,
                totalSteps: TOTAL_STEPS,
                message: 'Báo cáo đã được tạo nhưng không thể cấp quyền cho tài khoản Google của bạn. Báo cáo có thể là chế độ xem công khai hoặc yêu cầu quyền truy cập.',
                completed: true,
                data: { fileId: newDocId, googleDocsUrl, editUrl }
              });
            }
          }
        } catch (err) {
          this.logger.warn('Exception while granting permission:', err?.message || err);
          permissionGranted = false;
        }
      }

      // Save URL to database
      await this.prisma.ghgReport.update({
        where: { id: BigInt(ghgReportId) },
        data: { googleDocsUrl },
      });
      this.logger.log('✅ URL saved to database');

      this.logger.log('=== REPORT GENERATION COMPLETED ===');
      this.logger.log(`Google Docs URL: ${googleDocsUrl}`);

      // Emit completion event (note permission warning if applicable)
      if (emitProgress) {
        this.progressService.emitProgress(ghgReportId, {
          step: TOTAL_STEPS,
          totalSteps: TOTAL_STEPS,
          message: permissionGranted ? 'Hoàn tất tạo báo cáo' : 'Hoàn tất tạo báo cáo, nhưng không thể cấp quyền truy cập cho tài khoản của bạn',
          completed: true,
          data: {
            fileId: newDocId,
            googleDocsUrl,
            editUrl
          }
        });
      }

      return {
        fileId: newDocId,
        googleDocsUrl,
        editUrl,
      };
    } catch (error) {
      this.logger.error('❌ Failed to generate report:', error.message);
      this.logger.error(error.stack);
      
      // Emit error event
      if (emitProgress) {
        this.progressService.emitProgress(ghgReportId, {
          step: 0,
          totalSteps: TOTAL_STEPS,
          message: 'Có lỗi khi tạo báo cáo',
          completed: true,
          error: error.message || 'Unknown error'
        });
      }
      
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

      // Text summaries for Scope 1 sources
      scope1_summary_text: data.scope1_summary_text || '',
      stationary_summary_text: data.stationary_summary_text || '',
      mobile_summary_text: data.mobile_summary_text || '',

      // Product names list (comma-separated)
      product_names_list: data.product_names_list || '',

      // Refrigerant types list (comma-separated)
      refrigerant_types_list: data.refrigerant_types_list || '',

      // Carbon Sink aggregates
      carbon_sink_area_ha: data.carbon_sink_area_ha || '0',
      carbon_sink_absorption_factor: data.carbon_sink_absorption_factor || '2.0',
      total_absorption_tco2: data.total_carbon_absorption || '0',

      // Fuel & Wastewater totals
      total_electricity_consumption: data.total_electricity_consumption || '0',
      total_wastewater_volume: data.total_wastewater_volume || '0',
    };

    await this.googleDocsService.replacePlaceholders(docId, placeholders);
  }

  /**
   * Replace content sections (Production Processes & Wastewater Processes)
   * These are NOT tables but formatted text with images
   */
  private async replaceContentSections(docId: string, data: any): Promise<void> {
    // Replace {{PRODUCTION_PROCESSES}}
    if (data.production_processes && data.production_processes.length > 0) {
      let productionContent = '';
      
      data.production_processes.forEach((process, index) => {
        productionContent += `\nQuy trình ${index + 1}:\n\n`;
        
        // Placeholder for image (will be replaced later in insertAllImages step)
        if (process.prod_image_url) {
          productionContent += `{{IMAGE:PRODUCTION_PROCESS_${index}}}\n\n`;
        }
        
        productionContent += `Thuyết minh quy trình công nghệ: \n`;
        productionContent += `${process.prod_description || 'Không có thuyết minh'}\n\n`;
        
        if (index < data.production_processes.length - 1) {
          productionContent += `${'─'.repeat(50)}\n\n`;  // Horizontal line
        }
      });

      await this.googleDocsService.replacePlaceholders(docId, {
        PRODUCTION_PROCESSES: productionContent,
      });
    }

    // Replace {{WASTEWATER_PROCESSES}}
    if (data.wastewater_processes && data.wastewater_processes.length > 0) {
      let wastewaterContent = '';
      
      data.wastewater_processes.forEach((process, index) => {
        wastewaterContent += `\n2.2.5.${index + 1} ${process.ww_treatment_type}\n`;
        wastewaterContent += `Trạng thái: ${process.ww_has_treatment ? 'Có xử lý' : 'Không có xử lý'}\n\n`;
        
        // Placeholder for image (will be replaced later in insertAllImages step)
        if (process.ww_image_url) {
          wastewaterContent += `{{IMAGE:WASTEWATER_PROCESS_${index}}}\n\n`;
        }
        
        wastewaterContent += `Thuyết minh:\n`;
        wastewaterContent += `${process.ww_description || 'Không có thuyết minh'}\n\n`;
        
        if (index < data.wastewater_processes.length - 1) {
          wastewaterContent += `${'─'.repeat(50)}\n\n`;  // Horizontal line
        }
      });

      await this.googleDocsService.replacePlaceholders(docId, {
        WASTEWATER_PROCESSES: wastewaterContent,
      });
    } else {
      // Xóa placeholder khi không có dữ liệu
      await this.googleDocsService.removeMarker(docId, '{{WASTEWATER_PROCESSES}}');
    }
  }

  /**
   * Insert all tables
   */
  private async insertAllTables(docId: string, data: any): Promise<void> {
    this.logger.log('📊 Starting insertAllTables...');
    this.logger.log(`📊 Data keys: ${Object.keys(data).join(', ')}`);
    this.logger.log(`📊 ghg_detail_scope1 count: ${data.ghg_detail_scope1?.length || 0}`);
    this.logger.log(`📊 scope1_sources count: ${data.scope1_sources?.length || 0}`);
    this.logger.log(`📊 scope2_sources count: ${data.scope2_sources?.length || 0}`);
    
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

    // Product Outputs (Sản phẩm/Sản lượng)
    if (data.product_outputs && data.product_outputs.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:PRODUCT_OUTPUTS}}',
        ['STT', 'Sản phẩm', 'Đơn vị tính', 'Sản lượng'],
        data.product_outputs.map((p) => [
          p.po_stt,
          p.po_product_name,
          p.po_unit,
          p.po_output_amount,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:PRODUCT_OUTPUTS}}');
    }

    // Carbon Sinks (Bể hấp thụ KNK)
    if (data.carbon_sinks && data.carbon_sinks.length > 0) {
      const carbonSinkRows = data.carbon_sinks.map((s) => [
        s.cs_stt,
        s.cs_sink_type,
        s.cs_has_absorption,
        s.cs_area_ha,
        s.cs_absorption_tco2,
        s.cs_notes,
      ]);
      
      // Thêm row tổng hấp thụ
      const totalRow = [
        '',
        'Tổng cộng',
        '',
        '',
        data.total_carbon_absorption,
        '',
      ];
      
      await this.googleDocsService.insertTableWithTotalRow(
        docId,
        '{{TABLE:CARBON_SINKS}}',
        ['STT', 'Loại bể hấp thụ', 'Có hấp thụ', 'Diện tích (ha)', 'Hấp thụ (tCO₂/năm)', 'Ghi chú'],
        carbonSinkRows,
        totalRow
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:CARBON_SINKS}}');
    }

    // Construction Items - Xóa cột ghi chú và thêm row tổng cộng
    if (data.construction_items && data.construction_items.length > 0) {
      const constructionRows = data.construction_items.map((ci) => [
        ci.ci_stt,
        ci.ci_name,
        ci.ci_area_m2,
        ci.ci_area_percent,
      ]);
      
      // Thêm row tổng cộng
      const totalRow = [
        '',
        'Tổng cộng',
        data.total_construction_area,
        '100',
      ];
      
      await this.googleDocsService.insertTableWithTotalRow(
        docId,
        '{{TABLE:CONSTRUCTION_ITEMS}}',
        ['STT', 'Hạng mục công trình', 'Diện tích (m²)', 'Tỷ lệ (%)'],
        constructionRows,
        totalRow
      );
    }

    // Emission Sources (Grouped) - Bảng theo Hình 1
    // Cấu trúc: Phân loại | Nguồn phát thải | Hoạt động/thiết bị | GHG phát sinh
    // Group header được merge toàn bộ row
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
      // Sử dụng insertGroupedTableWithMerge để merge group header cells
      await this.googleDocsService.insertGroupedTableWithMerge(
        docId,
        '{{TABLE:EMISSION_SOURCES}}',
        emissionGroups,
        ['Phân loại', 'Nguồn phát thải', 'Hoạt động/thiết bị', 'GHG phát sinh']
      );
    }

    // GHG Detail - Grouped Table (Hình 2 style)
    // Lấy TẤT CẢ scope (1, 2, 3) - không chỉ scope 1
    // Cấu trúc 2-row header:
    // Row 1: Nguồn phát thải KNK | Danh mục | Khí nhà kính phát sinh (merge 5 cột)
    // Row 2: (empty) | (empty) | CO₂ | CH₄ | N₂O | HFCs (gộp HFC+HCFC) | SF₆
    const ghgDetailGroups = [];
    
    // Helper function để tạo rows từ ghg_detail data
    const mapGhgDetailToRows = (details: any[]) => details.map((g) => {
      // Gộp HFC và HCFC thành HFCs
      const hfcs = (g.ghg_hfc === 'x' || g.ghg_hcfc === 'x') ? 'x' : '';
      return [
        g.ghg_source_name,
        g.ghg_activity,
        g.ghg_fuel_type,
        g.ghg_co2,
        g.ghg_ch4,
        g.ghg_n2o,
        hfcs,
        g.ghg_sf6,
      ];
    });
    
    // Scope 1: Chia thành "Đốt cháy cố định" và "Rò rỉ"
    if (data.ghg_detail_scope1 && data.ghg_detail_scope1.length > 0) {
      const combustionRows = data.ghg_detail_scope1
        .filter(g => {
          const name = g.ghg_source_name.toLowerCase();
          return name.includes('đốt') || name.includes('cháy') || name.includes('cố định') || name.includes('di động');
        });
      
      const fugitiveRows = data.ghg_detail_scope1
        .filter(g => {
          const name = g.ghg_source_name.toLowerCase();
          return name.includes('rò') || name.includes('phát tán') || name.includes('nước thải') || name.includes('ga lạnh');
        });
      
      if (combustionRows.length > 0) {
        ghgDetailGroups.push({
          header: 'Đốt cháy cố định',
          rows: mapGhgDetailToRows(combustionRows),
        });
      }
      
      if (fugitiveRows.length > 0) {
        ghgDetailGroups.push({
          header: 'Rò rỉ',
          rows: mapGhgDetailToRows(fugitiveRows),
        });
      }
      
      // Nếu không match filter nào, lấy tất cả scope 1
      if (combustionRows.length === 0 && fugitiveRows.length === 0) {
        ghgDetailGroups.push({
          header: 'Phạm vi 1: Phát thải trực tiếp',
          rows: mapGhgDetailToRows(data.ghg_detail_scope1),
        });
      }
    }
    
    // Scope 2: Tiêu thụ điện
    if (data.ghg_detail_scope2 && data.ghg_detail_scope2.length > 0) {
      ghgDetailGroups.push({
        header: 'Phạm vi 2: Phát thải từ năng lượng gián tiếp',
        rows: mapGhgDetailToRows(data.ghg_detail_scope2),
      });
    }
    
    // Scope 3: Phát thải gián tiếp khác
    if (data.ghg_detail_scope3 && data.ghg_detail_scope3.length > 0) {
      ghgDetailGroups.push({
        header: 'Phạm vi 3: Phát thải gián tiếp khác',
        rows: mapGhgDetailToRows(data.ghg_detail_scope3),
      });
    }
    
    this.logger.log(`📊 GHG Detail groups: ${ghgDetailGroups.length}, total rows: ${ghgDetailGroups.reduce((sum, g) => sum + g.rows.length, 0)}`);
    
    if (ghgDetailGroups.length > 0 && ghgDetailGroups.some(g => g.rows.length > 0)) {
      // Sử dụng insertTableWithTwoRowHeader cho header 2 dòng
      await this.googleDocsService.insertTableWithTwoRowHeader(
        docId,
        '{{TABLE:GHG_DETAIL}}',
        // Header row 1 với colspan
        [
          { text: 'Nguồn phát thải KNK', colspan: 1 },
          { text: 'Hoạt động hoặc thiết bị', colspan: 1 },
          { text: 'Loại nhiên liệu', colspan: 1 },
          { text: 'Khí nhà kính phát sinh', colspan: 5 },
        ],
        // Header row 2
        ['', '', '', 'CO₂', 'CH₄', 'N₂O', 'HFCs', 'SF₆'],
        ghgDetailGroups
      );
    } else {
      // Xóa placeholder nếu không có dữ liệu
      await this.googleDocsService.removeMarker(docId, '{{TABLE:GHG_DETAIL}}');
    }

    // GHG Detail - Scope 1 (Bảng riêng - Hình 5 style với 2-row header)
    // Cấu trúc: TT | Nguồn phát thải | Hoạt động/thiết bị | Loại nhiên liệu | CO₂ | CH₄ | N₂O | HFCs | SF₆
    if (data.ghg_detail_scope1 && data.ghg_detail_scope1.length > 0) {
      // Lấy tất cả rows scope 1
      const allScope1Rows = data.ghg_detail_scope1.map((g, idx) => {
        // Gộp HFC và HCFC thành HFCs
        const hfcs = (g.ghg_hfc === 'x' || g.ghg_hcfc === 'x') ? 'x' : '';
        return [
          (idx + 1).toString(),
          g.ghg_source_name,
          g.ghg_activity,
          g.ghg_fuel_type || '',
          g.ghg_co2,
          g.ghg_ch4,
          g.ghg_n2o,
          hfcs,
          g.ghg_sf6,
        ];
      });
      
      await this.googleDocsService.insertSimpleTableWithTwoRowHeader(
        docId,
        '{{TABLE:GHG_DETAIL_SCOPE1}}',
        // Header row 1
        [
          { text: 'TT', colspan: 1 },
          { text: 'Nguồn phát thải', colspan: 1 },
          { text: 'Hoạt động hoặc thiết bị', colspan: 1 },
          { text: 'Loại nhiên liệu', colspan: 1 },
          { text: 'Khí nhà kính phát sinh', colspan: 5 },
        ],
        // Header row 2
        ['', '', '', '', 'CO₂', 'CH₄', 'N₂O', 'HFCs', 'SF₆'],
        allScope1Rows
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:GHG_DETAIL_SCOPE1}}');
    }

    // GHG Detail - Scope 2 (Hình 5 style)
    if (data.ghg_detail_scope2 && data.ghg_detail_scope2.length > 0) {
      const allScope2Rows = data.ghg_detail_scope2.map((g, idx) => {
        // Gộp HFC và HCFC thành HFCs
        const hfcs = (g.ghg_hfc === 'x' || g.ghg_hcfc === 'x') ? 'x' : '';
        return [
          (idx + 1).toString(),
          g.ghg_source_name,
          g.ghg_activity,
          g.ghg_fuel_type || '',
          g.ghg_co2,
          g.ghg_ch4,
          g.ghg_n2o,
          hfcs,
          g.ghg_sf6,
        ];
      });
      
      await this.googleDocsService.insertSimpleTableWithTwoRowHeader(
        docId,
        '{{TABLE:GHG_DETAIL_SCOPE2}}',
        [
          { text: 'TT', colspan: 1 },
          { text: 'Nguồn phát thải', colspan: 1 },
          { text: 'Hoạt động hoặc thiết bị', colspan: 1 },
          { text: 'Loại nhiên liệu', colspan: 1 },
          { text: 'Khí nhà kính phát sinh', colspan: 5 },
        ],
        ['', '', '', '', 'CO₂', 'CH₄', 'N₂O', 'HFCs', 'SF₆'],
        allScope2Rows
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:GHG_DETAIL_SCOPE2}}');
    }

    // GHG Detail - Scope 3 (Hình 5 style)
    if (data.ghg_detail_scope3 && data.ghg_detail_scope3.length > 0) {
      const allScope3Rows = data.ghg_detail_scope3.map((g, idx) => {
        // Gộp HFC và HCFC thành HFCs
        const hfcs = (g.ghg_hfc === 'x' || g.ghg_hcfc === 'x') ? 'x' : '';
        return [
          (idx + 1).toString(),
          g.ghg_source_name,
          g.ghg_activity,
          g.ghg_fuel_type || '',
          g.ghg_co2,
          g.ghg_ch4,
          g.ghg_n2o,
          hfcs,
          g.ghg_sf6,
        ];
      });
      
      await this.googleDocsService.insertSimpleTableWithTwoRowHeader(
        docId,
        '{{TABLE:GHG_DETAIL_SCOPE3}}',
        [
          { text: 'TT', colspan: 1 },
          { text: 'Nguồn phát thải', colspan: 1 },
          { text: 'Hoạt động hoặc thiết bị', colspan: 1 },
          { text: 'Loại nhiên liệu', colspan: 1 },
          { text: 'Khí nhà kính phát sinh', colspan: 5 },
        ],
        ['', '', '', '', 'CO₂', 'CH₄', 'N₂O', 'HFCs', 'SF₆'],
        allScope3Rows
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:GHG_DETAIL_SCOPE3}}');
    }

    // Bảng STATIONARY_SOURCE - Style giống GHG_DETAIL_SCOPE1 (TẤT CẢ dữ liệu, không filter)
    // Cấu trúc: TT | Nguồn phát thải | Hoạt động/thiết bị | Loại nhiên liệu | 5 cột khí
    if (data.stationary_source_table && data.stationary_source_table.length > 0) {
      const stationaryRows = data.stationary_source_table.map((s) => [
        s.stt,
        s.source_name,
        s.activity,
        s.fuel_type,
        s.co2,
        s.ch4,
        s.n2o,
        s.hfcs,
        s.sf6,
      ]);
      
      await this.googleDocsService.insertSimpleTableWithTwoRowHeader(
        docId,
        '{{TABLE:STATIONARY_SOURCE}}',
        [
          { text: 'TT', colspan: 1 },
          { text: 'Nguồn phát thải', colspan: 1 },
          { text: 'Hoạt động hoặc thiết bị', colspan: 1 },
          { text: 'Loại nhiên liệu', colspan: 1 },
          { text: 'Khí nhà kính phát sinh', colspan: 5 },
        ],
        ['', '', '', '', 'CO₂', 'CH₄', 'N₂O', 'HFCs', 'SF₆'],
        stationaryRows
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:STATIONARY_SOURCE}}');
    }

    // Bảng MOBILE_SOURCE - Xóa vì không dùng nữa
    await this.googleDocsService.removeMarker(docId, '{{TABLE:MOBILE_SOURCE}}');

    // REFRIGERANT_SOURCE - Theo hình 1
    if (data.refrigerant_source_table && data.refrigerant_source_table.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:REFRIGERANT_SOURCE}}',
        ['Dữ liệu thu thập', 'Số lượng (cái)', 'Môi chất', 'Nguồn dữ liệu'],
        data.refrigerant_source_table.map((r) => [
          r.equipment_info,
          r.equipment_count,
          r.refrigerant_type,
          r.data_source,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:REFRIGERANT_SOURCE}}');
    }

    // REFRIGERANT_RESULT - Theo hình 2
    if (data.refrigerant_result_table && data.refrigerant_result_table.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:REFRIGERANT_RESULT}}',
        ['Nguồn phát thải', 'Khối lượng môi chất lạnh (kg/năm)', 'GWP của chất làm lạnh', 'Tổng CO2e phát thải (Tấn)'],
        data.refrigerant_result_table.map((r) => [
          r.source_name,
          r.recharge_amount,
          r.gwp,
          r.emission_co2e,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:REFRIGERANT_RESULT}}');
    }

    // WASTEWATER_SOURCE - Theo hình 3
    if (data.wastewater_source_table && data.wastewater_source_table.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:WASTEWATER_SOURCE}}',
        ['Tháng', 'Ngày làm việc (đơn vị tính: ngày) 8h/ngày', 'Số lượng nhân viên'],
        data.wastewater_source_table.map((w) => [
          w.month,
          w.working_days,
          w.employee_count,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:WASTEWATER_SOURCE}}');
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

    // WASTEWATER_RESULT - Theo hình 4
    if (data.wastewater_result_table && data.wastewater_result_table.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:WASTEWATER_RESULT}}',
        ['Tháng', 'Ngày làm việc', 'Nhân viên', 'Nước thải (m³)', 'Phát thải (tCO2e)'],
        data.wastewater_result_table.map((w) => [
          w.month,
          w.working_days,
          w.employee_count,
          w.wastewater_volume,
          w.emission_co2e,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:WASTEWATER_RESULT}}');
    }

    // Electricity Emission
    if (data.electricity_emissions && data.electricity_emissions.length > 0) {
      // Prepare data rows
      const dataRows = data.electricity_emissions.map((ee) => [
        ee.ee_month,
        ee.ee_electricity_amount,
        ee.ee_data_source,
      ]);

      // Add total row
      dataRows.push([
        'Tổng cộng',
        data.total_electricity_kwh,
        '',
      ]);

      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:ELECTRICITY_EMISSION}}',
        ['Tháng', 'Lượng điện (kWh)', 'Nguồn dữ liệu'],
        dataRows
      );
    }

    // ELECTRICITY_RESULT - Theo hình 5
    if (data.electricity_result_table && data.electricity_result_table.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:ELECTRICITY_RESULT}}',
        ['Tháng', 'Lượng điện sử dụng (KWh)', 'Hệ số phát thải (tCO₂/MWh)', 'Lượng phát thải (tCO₂)'],
        data.electricity_result_table.map((e) => [
          e.month,
          e.electricity_amount,
          e.ef_co2_per_kwh,
          e.emission_co2e,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:ELECTRICITY_RESULT}}');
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

    // FUEL_BREAKDOWN - Bảng dynamic columns cho lượng nhiên liệu sử dụng
    if (data.fuel_breakdown_columns && data.fuel_breakdown_columns.length > 0) {
      // Tạo header động từ columns
      const fuelHeaders = ['Nguồn dữ liệu'];
      data.fuel_breakdown_columns.forEach((col: any) => {
        fuelHeaders.push(`${col.fb_header} ${col.fb_unit}`);
      });

      // Tạo data row
      const fuelDataRow = [data.fuel_breakdown_data_source || 'Thống kê, biên bản giao nhận'];
      data.fuel_breakdown_columns.forEach((col: any) => {
        fuelDataRow.push(col.fb_value);
      });

      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:FUEL_BREAKDOWN}}',
        fuelHeaders,
        [fuelDataRow]
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:FUEL_BREAKDOWN}}');
    }

    // FUEL_CONSUMPTION_SUMMARY - Bảng tổng hợp tiêu thụ năng lượng
    if (data.fuel_consumption_summary && data.fuel_consumption_summary.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:FUEL_CONSUMPTION_SUMMARY}}',
        ['STT', 'Loại năng lượng/nhiên liệu', 'Đơn vị', 'Lượng tiêu thụ'],
        data.fuel_consumption_summary.map((fcs: any) => [
          fcs.fcs_stt,
          fcs.fcs_category,
          fcs.fcs_unit,
          fcs.fcs_amount,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:FUEL_CONSUMPTION_SUMMARY}}');
    }

    // STATIONARY_FUEL_TABLES - Multiple tables (one per fuel type)
    if (data.stationary_fuel_tables && data.stationary_fuel_tables.length > 0) {
      // Step 1: Replace main marker with first table's content + marker for remaining
      let remainingMarker = '';
      if (data.stationary_fuel_tables.length > 1) {
        remainingMarker = '{{STATIONARY_FUEL_REMAINING}}';
      }
      
      const firstTable = data.stationary_fuel_tables[0];
      const firstContent = `\n${firstTable.sft_title}\n${firstTable.sft_description}\n\n{{TABLE:STATIONARY_FUEL_0}}\n${remainingMarker}`;
      
      await this.googleDocsService.replacePlaceholders(docId, {
        STATIONARY_FUEL_TABLES: firstContent,
      });
      
      // Insert first table
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:STATIONARY_FUEL_0}}',
        [
          `Lượng ${firstTable.sft_fuel_type} sử dụng (${firstTable.sft_unit})`,
          'Khối lượng nhiên liệu (Gg)',
          'Nhiệt trị (TJ/Gg)',
          'Phát thải (tCO₂e)'
        ],
        firstTable.sft_rows.map((row: any) => [
          row.sft_amount,
          row.sft_mass,
          row.sft_nvc,
          row.sft_emission_co2e,
        ])
      );
      
      // Step 2: Process remaining tables
      for (let i = 1; i < data.stationary_fuel_tables.length; i++) {
        const table = data.stationary_fuel_tables[i];
        const isLast = (i === data.stationary_fuel_tables.length - 1);
        const nextMarker = isLast ? '' : '{{STATIONARY_FUEL_REMAINING}}';
        
        const content = `\n${table.sft_title}\n${table.sft_description}\n\n{{TABLE:STATIONARY_FUEL_${i}}}\n${nextMarker}`;
        
        await this.googleDocsService.replacePlaceholders(docId, {
          STATIONARY_FUEL_REMAINING: content,
        });
        
        // Insert table
        await this.googleDocsService.insertTableAtMarker(
          docId,
          `{{TABLE:STATIONARY_FUEL_${i}}}`,
          [
            `Lượng ${table.sft_fuel_type} sử dụng (${table.sft_unit})`,
            'Khối lượng nhiên liệu (Gg)',
            'Nhiệt trị (TJ/Gg)',
            'Phát thải (tCO₂e)'
          ],
          table.sft_rows.map((row: any) => [
            row.sft_amount,
            row.sft_mass,
            row.sft_nvc,
            row.sft_emission_co2e,
          ])
        );
      }
    } else {
      await this.googleDocsService.removeMarker(docId, '{{STATIONARY_FUEL_TABLES}}');
    }

    // MOBILE_FUEL_TABLES - Multiple tables (one per fuel type)
    if (data.mobile_fuel_tables && data.mobile_fuel_tables.length > 0) {
      // Step 1: Replace main marker with first table's content + marker for remaining
      let remainingMarker = '';
      if (data.mobile_fuel_tables.length > 1) {
        remainingMarker = '{{MOBILE_FUEL_REMAINING}}';
      }
      
      const firstTable = data.mobile_fuel_tables[0];
      const firstContent = `\n${firstTable.mft_title}\n${firstTable.mft_description}\n\n{{TABLE:MOBILE_FUEL_0}}\n${remainingMarker}`;
      
      await this.googleDocsService.replacePlaceholders(docId, {
        MOBILE_FUEL_TABLES: firstContent,
      });
      
      // Insert first table
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:MOBILE_FUEL_0}}',
        [
          `Lượng ${firstTable.mft_fuel_type} sử dụng (${firstTable.mft_unit})`,
          'Khối lượng nhiên liệu (Gg)',
          'Nhiệt trị (TJ/Gg)',
          'Phát thải (tCO₂e)'
        ],
        firstTable.mft_rows.map((row: any) => [
          row.mft_amount,
          row.mft_mass,
          row.mft_nvc,
          row.mft_emission_co2e,
        ])
      );
      
      // Step 2: Process remaining tables
      for (let i = 1; i < data.mobile_fuel_tables.length; i++) {
        const table = data.mobile_fuel_tables[i];
        const isLast = (i === data.mobile_fuel_tables.length - 1);
        const nextMarker = isLast ? '' : '{{MOBILE_FUEL_REMAINING}}';
        
        const content = `\n${table.mft_title}\n${table.mft_description}\n\n{{TABLE:MOBILE_FUEL_${i}}}\n${nextMarker}`;
        
        await this.googleDocsService.replacePlaceholders(docId, {
          MOBILE_FUEL_REMAINING: content,
        });
        
        // Insert table
        await this.googleDocsService.insertTableAtMarker(
          docId,
          `{{TABLE:MOBILE_FUEL_${i}}}`,
          [
            `Lượng ${table.mft_fuel_type} sử dụng (${table.mft_unit})`,
            'Khối lượng nhiên liệu (Gg)',
            'Nhiệt trị (TJ/Gg)',
            'Phát thải (tCO₂e)'
          ],
          table.mft_rows.map((row: any) => [
            row.mft_amount,
            row.mft_mass,
            row.mft_nvc,
            row.mft_emission_co2e,
          ])
        );
      }
    } else {
      await this.googleDocsService.removeMarker(docId, '{{MOBILE_FUEL_TABLES}}');
    }

    // SUMMARY_RESULT - Theo hình 6: Bảng tổng hợp kết quả
    if (data.summary_result_table && data.summary_result_table.length > 0) {
      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:SUMMARY_RESULT}}',
        ['STT', 'Nguồn phát thải', 'Kết quả (tCO₂e)', 'Phần trăm (%)'],
        data.summary_result_table.map((s) => [
          s.stt,
          s.source_name,
          s.emission_co2e,
          s.percent,
        ])
      );
    } else {
      await this.googleDocsService.removeMarker(docId, '{{TABLE:SUMMARY_RESULT}}');
    }

    // UNCERTAINTY - Theo hình 7 với 2 row cuối: Điểm trung bình (U) và Độ không chắc chắn tổng hợp
    if (data.uncertainty_items && data.uncertainty_items.length > 0) {
      // Tạo rows chính
      const mainRows = data.uncertainty_items.map((ui) => [
        ui.ui_item_name,
        ui.ui_method,
        ui.ui_m_score,
        ui.ui_factor_source,
        ui.ui_f_score,
        ui.ui_p_score,
        ui.ui_share_percent_k,
        ui.ui_u_score,
      ]);

      // Thêm 2 row cuối
      mainRows.push([
        'Điểm trung bình (Điểm U)',
        '',
        '',
        '',
        '',
        '',
        '',
        data.average_u_score || '0.00',
      ]);

      mainRows.push([
        'Độ không chắc chắn tổng hợp',
        '',
        '',
        '',
        '',
        '',
        '',
        data.uncertainty_level || '',
      ]);

      await this.googleDocsService.insertTableAtMarker(
        docId,
        '{{TABLE:UNCERTAINTY}}',
        [
          'Hạng mục',
          'Phương pháp thống kê số liệu',
          'Điểm (M)',
          'Loại hệ số phát thải',
          'Điểm (F)',
          'Điểm cấp chính xác (P)',
          '% KNK theo hạng mục (K)',
          'Độ không chắc chắn tương ứng nguồn (U)',
        ],
        mainRows
      );
    }
  }

  /**
   * Insert all images (upload to targetFolderId - the year report folder)
   */
  private async insertAllImages(docId: string, data: any, targetFolderId: string): Promise<void> {
    // Org Chart
    if (data.scale_org_chart_url && this.isValidImageUrl(data.scale_org_chart_url)) {
      try {
        await this.googleDocsService.insertImageAtMarker(
          docId,
          '{{IMAGE:ORG_CHART}}',
          data.scale_org_chart_url,
          targetFolderId
        );
        this.logger.log('✅ Successfully inserted org chart image');
      } catch (error) {
        this.logger.error(`❌ Failed to insert org chart image: ${error.message}`);
        // Continue with report generation
      }
    } else if (data.scale_org_chart_url) {
      this.logger.warn(`⚠️ Invalid org chart URL: ${data.scale_org_chart_url}`);
    }

    // Production Process Images
    if (data.production_processes) {
      for (let i = 0; i < data.production_processes.length; i++) {
        const process = data.production_processes[i];
        if (process.prod_image_url && this.isValidImageUrl(process.prod_image_url)) {
          try {
            await this.googleDocsService.insertImageAtMarker(
              docId,
              `{{IMAGE:PRODUCTION_PROCESS_${i}}}`,
              process.prod_image_url,
              targetFolderId
            );
            this.logger.log(`✅ Successfully inserted production process image ${i + 1}`);
          } catch (error) {
            this.logger.error(`❌ Failed to insert production process image ${i + 1}: ${error.message}`);
            // Continue with next image
          }
        } else if (process.prod_image_url) {
          this.logger.warn(`⚠️ Invalid production process URL ${i + 1}: ${process.prod_image_url}`);
        }
      }
    }

    // Wastewater Process Images
    if (data.wastewater_processes) {
      for (let i = 0; i < data.wastewater_processes.length; i++) {
        const process = data.wastewater_processes[i];
        if (process.ww_image_url && this.isValidImageUrl(process.ww_image_url)) {
          try {
            await this.googleDocsService.insertImageAtMarker(
              docId,
              `{{IMAGE:WASTEWATER_PROCESS_${i}}}`,
              process.ww_image_url,
              targetFolderId
            );
            this.logger.log(`✅ Successfully inserted wastewater process image ${i + 1}`);
          } catch (error) {
            this.logger.error(`❌ Failed to insert wastewater process image ${i + 1}: ${error.message}`);
            // Continue with next image
          }
        } else if (process.ww_image_url) {
          this.logger.warn(`⚠️ Invalid wastewater process URL ${i + 1}: ${process.ww_image_url}`);
        }
      }
    }
  }

  /**
   * Cleanup remaining table/image placeholders that weren't filled due to no data
   */
  private async cleanupRemainingPlaceholders(docId: string): Promise<void> {
    // Danh sách tất cả các TABLE placeholders có thể còn sót
    const tablePlaceholders = [
      '{{TABLE:EQUIPMENT}}',
      '{{TABLE:PRODUCT_OUTPUTS}}',
      '{{TABLE:CARBON_SINKS}}',
      '{{TABLE:CONSTRUCTION_ITEMS}}',
      '{{TABLE:EMISSION_SOURCES}}',
      '{{TABLE:GHG_DETAIL}}',
      '{{TABLE:GHG_DETAIL_SCOPE1}}',
      '{{TABLE:GHG_DETAIL_SCOPE2}}',
      '{{TABLE:GHG_DETAIL_SCOPE3}}',
      '{{TABLE:STATIONARY_SOURCE}}',
      '{{TABLE:MOBILE_SOURCE}}',
      '{{TABLE:REFRIGERANT_SOURCE}}',
      '{{TABLE:REFRIGERANT_RESULT}}',
      '{{TABLE:WASTEWATER_SOURCE}}',
      '{{TABLE:WASTEWATER_RESULT}}',
      '{{TABLE:STATIONARY_COMBUSTION}}',
      '{{TABLE:MOBILE_COMBUSTION}}',
      '{{TABLE:REFRIGERANT_LEAKAGE}}',
      '{{TABLE:WASTEWATER_EMISSION}}',
      '{{TABLE:ELECTRICITY_EMISSION}}',
      '{{TABLE:ELECTRICITY_RESULT}}',
      '{{TABLE:SCOPE3_EMISSION}}',
      '{{TABLE:FUEL_BREAKDOWN}}',
      '{{TABLE:FUEL_CONSUMPTION_SUMMARY}}',
      '{{TABLE:SUMMARY_RESULT}}',
      '{{TABLE:UNCERTAINTY}}',
      '{{STATIONARY_FUEL_TABLES}}',
      '{{MOBILE_FUEL_TABLES}}',
      // Dynamic table markers (cleanup nếu bị sót)
      '{{STATIONARY_FUEL_REMAINING}}',
      '{{MOBILE_FUEL_REMAINING}}',
    ];

    // Cleanup dynamic TABLE markers (for STATIONARY and MOBILE fuel)
    for (let i = 0; i < 20; i++) {
      await this.googleDocsService.removeMarker(docId, `{{TABLE:STATIONARY_FUEL_${i}}}`);
      await this.googleDocsService.removeMarker(docId, `{{TABLE:MOBILE_FUEL_${i}}}`);
    }

    for (const placeholder of tablePlaceholders) {
      await this.googleDocsService.removeMarker(docId, placeholder);
    }

    this.logger.log(`🧹 Cleaned up ${tablePlaceholders.length} potential leftover placeholders`);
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

  /**
   * Validate if URL is a valid image URL (http/https or relative path)
   */
  private isValidImageUrl(url: string): boolean {
    if (!url || typeof url !== 'string') {
      return false;
    }
    const trimmed = url.trim();
    // Accept http/https URLs or relative paths starting with /
    return trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/');
  }

  /**
   * Convert relative URL to absolute URL
   */
  private getAbsoluteImageUrl(url: string): string {
    if (!url) return url;
    const trimmed = url.trim();
    
    // Already absolute
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    
    // Relative path - convert to absolute
    if (trimmed.startsWith('/')) {
      const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';
      return `${apiBaseUrl}${trimmed}`;
    }
    
    return trimmed;
  }
}