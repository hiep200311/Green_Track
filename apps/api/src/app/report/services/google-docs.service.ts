import { Injectable, Logger } from '@nestjs/common';
import { google } from 'googleapis';
import * as fs from 'fs';
import * as path from 'path';

interface GoogleDocsConfig {
  templateDocId: string;
  outputFolderId: string;
  serviceAccountKeyPath: string;
}

@Injectable()
export class GoogleDocsService {
  private readonly logger = new Logger(GoogleDocsService.name);
  private auth: any;
  private docs: any;
  private drive: any;

  constructor() {
    this.initializeGoogleAPI();
  }

  /**
   * Khởi tạo Google API với Service Account
   */
  private initializeGoogleAPI() {
    try {
      // Đọc service account key
      const keyFilePath = path.join(
        process.cwd(),
        process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH ||
          'google-service-account.json',
      );

      if (!fs.existsSync(keyFilePath)) {
        this.logger.warn(
          `Service account key not found: ${keyFilePath}. Google Docs integration will be disabled.`,
        );
        return;
      }

      // Tạo GoogleAuth với service account
      this.auth = new google.auth.GoogleAuth({
        keyFile: keyFilePath,
        scopes: [
          'https://www.googleapis.com/auth/documents',
          'https://www.googleapis.com/auth/drive',
        ],
      });

      // Khởi tạo API clients
      this.docs = google.docs({ version: 'v1', auth: this.auth });
      this.drive = google.drive({ version: 'v3', auth: this.auth });

      this.logger.log('✅ Google API initialized successfully');
    } catch (error) {
      this.logger.error('❌ Failed to initialize Google API:', error.message);
      // throw error;
    }
  }

  /**
   * Tạo hoặc lấy folder hierarchy: Root > Company > Facility > Báo cáo năm XXXX
   */
  async getOrCreateReportFolder(
    rootFolderId: string,
    companyName: string,
    facilityName: string,
    reportYear: number,
  ): Promise<string> {
    try {
      // 1. Tạo/lấy folder Company
      const companyFolderId = await this.getOrCreateFolder(
        this.sanitizeFolderName(companyName),
        rootFolderId,
      );
      this.logger.log(`📁 Company folder: ${companyFolderId}`);

      // 2. Tạo/lấy folder Facility
      const facilityFolderId = await this.getOrCreateFolder(
        this.sanitizeFolderName(facilityName),
        companyFolderId,
      );
      this.logger.log(`📁 Facility folder: ${facilityFolderId}`);

      // 3. Tạo/lấy folder Báo cáo năm
      const yearFolderName = `Báo cáo năm ${reportYear}`;
      const yearFolderId = await this.getOrCreateFolder(
        yearFolderName,
        facilityFolderId,
      );
      this.logger.log(`📁 Year folder: ${yearFolderId}`);

      return yearFolderId;
    } catch (error) {
      this.logger.error('❌ Failed to create folder hierarchy:', error.message);
      throw error;
    }
  }

  /**
   * Tạo hoặc lấy folder theo tên
   */
  private async getOrCreateFolder(
    folderName: string,
    parentFolderId: string,
  ): Promise<string> {
    try {
      // Tìm folder đã tồn tại
      const searchResponse = await this.drive.files.list({
        q: `name='${folderName.replace(/'/g, "\\'")}' and '${parentFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: 'files(id, name)',
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
      });

      if (searchResponse.data.files && searchResponse.data.files.length > 0) {
        return searchResponse.data.files[0].id;
      }

      // Tạo folder mới
      const createResponse = await this.drive.files.create({
        requestBody: {
          name: folderName,
          mimeType: 'application/vnd.google-apps.folder',
          parents: [parentFolderId],
        },
        fields: 'id',
        supportsAllDrives: true,
      });

      this.logger.log(`📁 Created folder: ${folderName}`);
      return createResponse.data.id;
    } catch (error) {
      this.logger.error(
        `❌ Failed to get/create folder ${folderName}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Sanitize folder name (remove invalid characters)
   */
  private sanitizeFolderName(name: string): string {
    return name
      .replace(/[<>:"/\\|?*]/g, '_')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 100);
  }

  /**
   * Copy template document
   */
  async copyTemplate(
    templateDocId: string,
    facilityName: string,
    reportYear: number,
    outputFolderId: string,
  ): Promise<string> {
    try {
      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-')
        .slice(0, -5);
      const newFileName = `BaoCao_KNK_${facilityName}_${reportYear}_${timestamp}`;

      const response = await this.drive.files.copy({
        fileId: templateDocId,
        supportsAllDrives: true,
        requestBody: {
          name: newFileName,
          parents: [outputFolderId],
        },
      });

      const newDocId = response.data.id;
      this.logger.log(`✅ Template copied: ${newDocId}`);

      return newDocId;
    } catch (error) {
      this.logger.error('❌ Failed to copy template:', error.message);
      throw error;
    }
  }

  /**
   * Replace placeholders trong document
   */
  async replacePlaceholders(
    docId: string,
    placeholders: Record<string, any>,
  ): Promise<void> {
    try {
      const requests = [];

      // Tạo batch requests để replace tất cả placeholders
      for (const [key, value] of Object.entries(placeholders)) {
        const placeholder = `{{${key}}}`;
        const replacement = this.formatValue(value);

        requests.push({
          replaceAllText: {
            containsText: {
              text: placeholder,
              matchCase: true,
            },
            replaceText: replacement,
          },
        });
      }

      if (requests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId: docId,
          requestBody: {
            requests: requests,
          },
        });

        this.logger.log(`✅ Replaced ${requests.length} placeholders`);
      }
    } catch (error) {
      this.logger.error('❌ Failed to replace placeholders:', error.message);
      throw error;
    }
  }

  /**
   * Tìm vị trí của marker trong document
   */
  async findMarkerPosition(
    docId: string,
    marker: string,
  ): Promise<number | null> {
    try {
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      for (const element of content) {
        if (element.paragraph) {
          for (const textElement of element.paragraph.elements || []) {
            if (
              textElement.textRun &&
              textElement.textRun.content.includes(marker)
            ) {
              return textElement.startIndex;
            }
          }
        }
      }

      return null;
    } catch (error) {
      this.logger.error(`❌ Failed to find marker ${marker}:`, error.message);
      return null;
    }
  }

  /**
   * Xóa marker khỏi document (khi không có dữ liệu cho bảng)
   */
  async removeMarker(docId: string, marker: string): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.log(`ℹ️ Marker ${marker} not found, nothing to remove`);
        return;
      }

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: {
          requests: [
            {
              deleteContentRange: {
                range: {
                  startIndex: markerPosition,
                  endIndex: markerPosition + marker.length,
                },
              },
            },
          ],
        },
      });

      this.logger.log(`🗑️ Removed marker ${marker}`);
    } catch (error) {
      this.logger.warn(`⚠️ Failed to remove marker ${marker}:`, error.message);
    }
  }

  /**
   * Insert table tại vị trí marker
   *
   * Chiến lược mới:
   * 1. Xóa marker và insert table
   * 2. Fetch document để lấy table structure tại vị trí vừa insert
   * 3. Fill data từ cuối lên đầu để tránh index shift
   */
  async insertTableAtMarker(
    docId: string,
    marker: string,
    headers: string[],
    rows: any[][],
  ): Promise<void> {
    try {
      // 1. Tìm vị trí marker
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Marker not found: ${marker}`);
        return;
      }

      this.logger.log(
        `📍 Found marker ${marker} at position ${markerPosition}`,
      );
      this.logger.log(
        `📊 Creating table: ${headers.length} columns x ${rows.length + 1} rows`,
      );

      // 2. Xóa marker và insert table trong 1 batch
      const createTableRequests = [
        // Xóa marker trước
        {
          deleteContentRange: {
            range: {
              startIndex: markerPosition,
              endIndex: markerPosition + marker.length,
            },
          },
        },
        // Insert table tại vị trí marker (sau khi xóa)
        {
          insertTable: {
            rows: rows.length + 1, // +1 cho header
            columns: headers.length,
            location: {
              index: markerPosition,
            },
          },
        },
      ];

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests: createTableRequests },
      });

      this.logger.log(`✅ Table structure created, now filling data...`);

      // 3. Fetch document và tìm table tại vị trí vừa insert
      const doc = await this.docs.documents.get({ documentId: docId });
      const table = this.findTableAtPosition(
        doc.data.body.content,
        markerPosition,
      );

      if (!table) {
        this.logger.warn('⚠️ Table not found after insertion');
        return;
      }

      // 4. Điền dữ liệu vào table
      await this.fillTableDataDirect(docId, table, headers, rows);

      this.logger.log(`✅ Inserted table at ${marker} (${rows.length} rows)`);
    } catch (error) {
      this.logger.error(
        `❌ Failed to insert table at ${marker}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Tìm table tại vị trí gần với insertPosition
   * Table sẽ được insert tại hoặc gần vị trí marker
   */
  private findTableAtPosition(content: any[], insertPosition: number): any {
    // Tìm table có startIndex gần với insertPosition nhất
    let closestTable = null;
    let closestDistance = Infinity;

    for (const element of content) {
      if (element.table) {
        const distance = Math.abs(element.startIndex - insertPosition);
        this.logger.debug(
          `🔍 Table found at ${element.startIndex}, distance from ${insertPosition}: ${distance}`,
        );
        // Table phải ở gần vị trí insert (trong khoảng 200 characters để đảm bảo tìm được)
        if (distance < closestDistance && distance < 200) {
          closestTable = element.table;
          closestDistance = distance;
        }
      }
    }

    if (closestTable) {
      this.logger.log(
        `✅ Found table at distance ${closestDistance} from position ${insertPosition}`,
      );
    } else {
      this.logger.warn(`⚠️ No table found near position ${insertPosition}`);
    }

    return closestTable;
  }

  /**
   * Điền dữ liệu trực tiếp vào table đã biết
   * Sử dụng chiến lược insert từ cuối lên đầu
   */
  private async fillTableDataDirect(
    docId: string,
    table: any,
    headers: string[],
    rows: any[][],
  ): Promise<void> {
    try {
      // Thu thập tất cả cells cần fill
      const cells: Array<{
        startIndex: number;
        text: string;
        isHeader: boolean;
      }> = [];

      // Thu thập header cells
      const headerRow = table.tableRows[0];
      headers.forEach((header, colIndex) => {
        if (header && header.trim()) {
          const cell = headerRow.tableCells[colIndex];
          if (cell && cell.content && cell.content[0]) {
            cells.push({
              startIndex: cell.content[0].startIndex,
              text: header,
              isHeader: true,
            });
          }
        }
      });

      // Thu thập data cells
      rows.forEach((row, rowIndex) => {
        const tableRow = table.tableRows[rowIndex + 1];
        if (!tableRow) return;

        row.forEach((cellValue, colIndex) => {
          const text = this.formatValue(cellValue);
          if (text && text.trim()) {
            const cell = tableRow.tableCells[colIndex];
            if (cell && cell.content && cell.content[0]) {
              cells.push({
                startIndex: cell.content[0].startIndex,
                text,
                isHeader: false,
              });
            }
          }
        });
      });

      if (cells.length === 0) {
        this.logger.log('No cells to fill');
        return;
      }

      // Sắp xếp theo startIndex giảm dần (từ cuối lên đầu)
      cells.sort((a, b) => b.startIndex - a.startIndex);

      // Tạo insert requests
      const insertRequests = cells.map((cell) => ({
        insertText: {
          location: { index: cell.startIndex },
          text: cell.text,
        },
      }));

      // Execute insert requests
      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests: insertRequests },
      });

      // Style header row (bold)
      await this.styleTableHeaders(docId, headers.length, rows.length + 1);

      this.logger.log(`✅ Filled ${cells.length} cells`);
    } catch (error) {
      this.logger.error('❌ Failed to fill table data:', error.message);
      throw error;
    }
  }

  /**
   * Style header row của table cuối cùng được thao tác
   */
  private async styleTableHeaders(
    docId: string,
    columnCount: number,
    rowCount: number,
  ): Promise<void> {
    try {
      // Fetch lại document để lấy index mới
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      // Tìm table với kích thước khớp (table vừa fill data)
      let targetTable = null;
      for (const element of content) {
        if (
          element.table &&
          element.table.tableRows.length === rowCount &&
          element.table.tableRows[0].tableCells.length === columnCount
        ) {
          targetTable = element.table;
        }
      }

      if (!targetTable) return;

      const styleRequests = [];
      const headerRow = targetTable.tableRows[0];

      for (const cell of headerRow.tableCells) {
        if (cell && cell.content) {
          for (const contentElement of cell.content) {
            if (contentElement.paragraph && contentElement.paragraph.elements) {
              for (const textElement of contentElement.paragraph.elements) {
                if (textElement.textRun && textElement.textRun.content.trim()) {
                  styleRequests.push({
                    updateTextStyle: {
                      range: {
                        startIndex: textElement.startIndex,
                        endIndex: textElement.endIndex,
                      },
                      textStyle: { bold: true },
                      fields: 'bold',
                    },
                  });
                }
              }
            }
          }
        }
      }

      if (styleRequests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId: docId,
          requestBody: { requests: styleRequests },
        });
      }
    } catch (error) {
      this.logger.warn('⚠️ Failed to style headers:', error.message);
    }
  }

  /**
   * Insert table với header grouping (cho Emission Sources, GHG Detail, etc.)
   *
   * Sử dụng cùng chiến lược như insertTableAtMarker:
   * - Insert từ cuối lên đầu để tránh index shift
   *
   * @param tableHeaders - Mảng header cho bảng (linh hoạt số cột)
   */
  async insertGroupedTable(
    docId: string,
    marker: string,
    groups: Array<{
      header: string;
      rows: any[][];
    }>,
    tableHeaders?: string[],
  ): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Marker not found: ${marker}`);
        return;
      }

      // Calculate total rows
      const totalRows = groups.reduce(
        (sum, group) => sum + group.rows.length + 1,
        0,
      ); // +1 cho header của mỗi group

      // Sử dụng headers được truyền vào hoặc headers mặc định
      const headers = tableHeaders || [
        'Phân loại',
        'Nguồn phát thải',
        'Hoạt động/thiết bị',
        'GHG phát sinh',
      ];

      this.logger.log(
        `📍 Found marker ${marker} at position ${markerPosition}`,
      );
      this.logger.log(
        `📊 Creating grouped table: ${headers.length} columns x ${totalRows + 1} rows`,
      );

      const requests = [
        // Xóa marker
        {
          deleteContentRange: {
            range: {
              startIndex: markerPosition,
              endIndex: markerPosition + marker.length,
            },
          },
        },
        // Insert table
        {
          insertTable: {
            rows: totalRows + 1, // +1 cho table header
            columns: headers.length,
            location: {
              index: markerPosition,
            },
          },
        },
      ];

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests },
      });

      // Fetch document và tìm table tại vị trí vừa insert
      const doc = await this.docs.documents.get({ documentId: docId });
      const table = this.findTableAtPosition(
        doc.data.body.content,
        markerPosition,
      );

      if (!table) {
        this.logger.warn('⚠️ Grouped table not found after insertion');
        return;
      }

      // Fill grouped data
      await this.fillGroupedTableDataDirect(
        docId,
        table,
        headers,
        groups,
        totalRows + 1,
      );

      this.logger.log(`✅ Inserted grouped table at ${marker}`);
    } catch (error) {
      this.logger.error(`❌ Failed to insert grouped table:`, error.message);
      throw error;
    }
  }

  /**
   * Insert table với row tổng cộng ở cuối
   */
  async insertTableWithTotalRow(
    docId: string,
    marker: string,
    headers: string[],
    rows: any[][],
    totalRow: any[],
  ): Promise<void> {
    try {
      // Thêm row tổng cộng vào cuối
      const allRows = [...rows, totalRow];

      // Sử dụng insertTableAtMarker với rows đã bao gồm total
      await this.insertTableAtMarker(docId, marker, headers, allRows);

      // TODO: Style row tổng cộng (bold) nếu cần
    } catch (error) {
      this.logger.error(
        `❌ Failed to insert table with total row at ${marker}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Điền dữ liệu grouped table trực tiếp vào table đã biết
   */
  private async fillGroupedTableDataDirect(
    docId: string,
    table: any,
    tableHeaders: string[],
    groups: Array<{ header: string; rows: any[][] }>,
    expectedRowCount: number,
  ): Promise<void> {
    try {
      // Thu thập tất cả cells cần fill
      const cells: Array<{
        rowIndex: number;
        colIndex: number;
        startIndex: number;
        text: string;
        isHeader: boolean;
        isGroupHeader: boolean;
      }> = [];

      let currentRowIndex = 0;

      // Thu thập table header cells
      const headerRow = table.tableRows[currentRowIndex];
      tableHeaders.forEach((header, colIndex) => {
        if (header && header.trim()) {
          const cell = headerRow.tableCells[colIndex];
          if (cell && cell.content && cell.content[0]) {
            cells.push({
              rowIndex: currentRowIndex,
              colIndex,
              startIndex: cell.content[0].startIndex,
              text: header,
              isHeader: true,
              isGroupHeader: false,
            });
          }
        }
      });

      currentRowIndex++;

      // Thu thập group data
      for (const group of groups) {
        // Group header row
        const groupHeaderRow = table.tableRows[currentRowIndex];
        if (groupHeaderRow) {
          const firstCell = groupHeaderRow.tableCells[0];
          if (firstCell && firstCell.content && firstCell.content[0]) {
            cells.push({
              rowIndex: currentRowIndex,
              colIndex: 0,
              startIndex: firstCell.content[0].startIndex,
              text: group.header,
              isHeader: false,
              isGroupHeader: true,
            });
          }
        }

        currentRowIndex++;

        // Data rows
        for (const row of group.rows) {
          const tableRow = table.tableRows[currentRowIndex];
          if (!tableRow) {
            currentRowIndex++;
            continue;
          }

          row.forEach((cellValue, colIndex) => {
            const text = this.formatValue(cellValue);
            if (text && text.trim()) {
              const cell = tableRow.tableCells[colIndex];
              if (cell && cell.content && cell.content[0]) {
                cells.push({
                  rowIndex: currentRowIndex,
                  colIndex,
                  startIndex: cell.content[0].startIndex,
                  text,
                  isHeader: false,
                  isGroupHeader: false,
                });
              }
            }
          });

          currentRowIndex++;
        }
      }

      if (cells.length === 0) {
        this.logger.log('No cells to fill in grouped table');
        return;
      }

      // Sắp xếp theo startIndex giảm dần (từ cuối lên đầu)
      cells.sort((a, b) => b.startIndex - a.startIndex);

      // Tạo insert requests
      const insertRequests = cells.map((cell) => ({
        insertText: {
          location: { index: cell.startIndex },
          text: cell.text,
        },
      }));

      // Execute insert requests
      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests: insertRequests },
      });

      // Style headers và group headers
      await this.styleGroupedTableHeaders(
        docId,
        tableHeaders.length,
        expectedRowCount,
        groups,
      );

      this.logger.log(`✅ Filled ${cells.length} cells in grouped table`);
    } catch (error) {
      this.logger.error('❌ Failed to fill grouped table:', error.message);
      throw error;
    }
  }

  /**
   * Style headers cho grouped table
   */
  private async styleGroupedTableHeaders(
    docId: string,
    columnCount: number,
    rowCount: number,
    groups: Array<{ header: string; rows: any[][] }>,
  ): Promise<void> {
    try {
      // Fetch lại document để lấy index mới
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      // Tìm table với kích thước khớp
      let tableAfterInsert = null;
      for (const element of content) {
        if (
          element.table &&
          element.table.tableRows.length === rowCount &&
          element.table.tableRows[0].tableCells.length === columnCount
        ) {
          tableAfterInsert = element.table;
        }
      }

      if (!tableAfterInsert) return;

      const styleRequests = [];

      // Style table header row (bold)
      const headerRowAfterInsert = tableAfterInsert.tableRows[0];
      for (const cell of headerRowAfterInsert.tableCells) {
        if (cell && cell.content) {
          for (const contentElement of cell.content) {
            if (contentElement.paragraph && contentElement.paragraph.elements) {
              for (const textElement of contentElement.paragraph.elements) {
                if (textElement.textRun && textElement.textRun.content.trim()) {
                  styleRequests.push({
                    updateTextStyle: {
                      range: {
                        startIndex: textElement.startIndex,
                        endIndex: textElement.endIndex,
                      },
                      textStyle: { bold: true },
                      fields: 'bold',
                    },
                  });
                }
              }
            }
          }
        }
      }

      // Style group header rows (bold + background)
      let rowIdx = 1;
      for (const group of groups) {
        const groupRow = tableAfterInsert.tableRows[rowIdx];
        if (groupRow) {
          const firstCell = groupRow.tableCells[0];
          if (firstCell && firstCell.content) {
            for (const contentElement of firstCell.content) {
              if (
                contentElement.paragraph &&
                contentElement.paragraph.elements
              ) {
                for (const textElement of contentElement.paragraph.elements) {
                  if (
                    textElement.textRun &&
                    textElement.textRun.content.trim()
                  ) {
                    styleRequests.push({
                      updateTextStyle: {
                        range: {
                          startIndex: textElement.startIndex,
                          endIndex: textElement.endIndex,
                        },
                        textStyle: {
                          bold: true,
                          backgroundColor: {
                            color: {
                              rgbColor: { red: 0.88, green: 0.88, blue: 0.88 },
                            },
                          },
                        },
                        fields: 'bold,backgroundColor',
                      },
                    });
                  }
                }
              }
            }
          }
        }
        rowIdx += group.rows.length + 1;
      }

      if (styleRequests.length > 0) {
        // Split into chunks nếu cần
        const chunkSize = 100;
        for (let i = 0; i < styleRequests.length; i += chunkSize) {
          const chunk = styleRequests.slice(i, i + chunkSize);
          await this.docs.documents.batchUpdate({
            documentId: docId,
            requestBody: { requests: chunk },
          });
        }
      }
    } catch (error) {
      this.logger.warn(
        '⚠️ Failed to style grouped table headers:',
        error.message,
      );
    }
  }

  /**
   * Insert image tại marker
   * Google Docs API yêu cầu URL phải publicly accessible hoặc image phải được upload lên Drive
   * @param targetFolderId - Folder to upload image to (default: output folder)
   */
  async insertImageAtMarker(
    docId: string,
    marker: string,
    imageUrl: string,
    targetFolderId?: string,
  ): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Image marker not found: ${marker}`);
        return;
      }

      // Convert relative URL to absolute URL
      const absoluteImageUrl = this.convertToAbsoluteUrl(imageUrl);
      this.logger.log(
        `📷 Processing image: ${imageUrl} -> ${absoluteImageUrl}`,
      );

      let finalImageUrl: string | null = null;

      // BẮT BUỘC phải download và upload lên Drive
      // Google Docs không chấp nhận localhost URLs
      try {
        const axios = require('axios');
        const { Readable } = require('stream');

        // Download image từ absolute URL
        this.logger.log(`⬇️ Downloading image from: ${absoluteImageUrl}`);
        const response = await axios.get(absoluteImageUrl, {
          responseType: 'arraybuffer',
          timeout: 15000,
          validateStatus: (status: number) => status === 200,
          maxRedirects: 5,
        });

        const imageBuffer = Buffer.from(response.data);
        this.logger.log(`✅ Downloaded ${imageBuffer.length} bytes`);

        // Detect file extension from URL or content-type
        const contentType = response.headers['content-type'] || 'image/jpeg';
        const ext = this.getImageExtension(absoluteImageUrl, contentType);
        const fileName = `report_image_${Date.now()}.${ext}`;

        // Convert Buffer to Readable Stream (required by Google Drive API)
        const bufferStream = new Readable();
        bufferStream.push(imageBuffer);
        bufferStream.push(null); // End of stream

        // Upload image to Drive - sử dụng targetFolderId nếu có, nếu không thì dùng output folder
        const uploadFolderId =
          targetFolderId || process.env.GOOGLE_DRIVE_OUTPUT_FOLDER_ID;
        if (!uploadFolderId) {
          throw new Error('No folder ID available for image upload');
        }

        this.logger.log(
          `⬆️ Uploading to Drive folder ${uploadFolderId} as: ${fileName}`,
        );
        const driveFile = await this.drive.files.create({
          requestBody: {
            name: fileName,
            parents: [uploadFolderId],
          },
          media: {
            mimeType: contentType,
            body: bufferStream,
          },
          fields: 'id, name',
          supportsAllDrives: true, // Support Shared Drives
        });

        this.logger.log(`✅ Drive file created: ${driveFile.data.id}`);

        // Make the file publicly readable
        await this.drive.permissions.create({
          fileId: driveFile.data.id,
          requestBody: {
            role: 'reader',
            type: 'anyone',
          },
          supportsAllDrives: true, // Support Shared Drives
        });

        // Get public URL from Drive
        finalImageUrl = `https://drive.google.com/uc?export=view&id=${driveFile.data.id}`;
        this.logger.log(`✅ Image uploaded to Drive: ${finalImageUrl}`);
      } catch (uploadError) {
        this.logger.error(
          `❌ Failed to upload image to Drive: ${uploadError.message}`,
        );
        if (uploadError.response) {
          this.logger.error(
            `HTTP ${uploadError.response.status}: ${uploadError.response.statusText}`,
          );
        }
        // Nếu không upload được lên Drive → SKIP image này, không insert
        this.logger.warn(
          `⚠️ Skipping image insertion for ${marker} - cannot upload to Drive`,
        );

        // Xóa marker để không bị lỗi template
        await this.removeMarker(docId, marker);
        return;
      }

      // Nếu không có finalImageUrl (không nên xảy ra) → skip
      if (!finalImageUrl) {
        this.logger.warn(`⚠️ No valid image URL for ${marker}, skipping`);
        await this.removeMarker(docId, marker);
        return;
      }

      const requests = [
        // Xóa marker
        {
          deleteContentRange: {
            range: {
              startIndex: markerPosition,
              endIndex: markerPosition + marker.length,
            },
          },
        },
        // Insert image
        {
          insertInlineImage: {
            location: {
              index: markerPosition,
            },
            uri: finalImageUrl,
            objectSize: {
              height: {
                magnitude: 300,
                unit: 'PT',
              },
              width: {
                magnitude: 450,
                unit: 'PT',
              },
            },
          },
        },
      ];

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests },
      });

      this.logger.log(`✅ Inserted image at ${marker}`);
    } catch (error) {
      this.logger.error(
        `❌ Failed to insert image at ${marker}:`,
        error.message,
      );
      if (error.response?.data) {
        this.logger.error(
          `API Error details:`,
          JSON.stringify(error.response.data, null, 2),
        );
      }
      throw error; // Throw để caller biết có lỗi
    }
  }

  /**
   * Get parent folder của document
   */
  private async getDocumentParentFolder(docId: string): Promise<string> {
    try {
      const file = await this.drive.files.get({
        fileId: docId,
        fields: 'parents',
      });
      return file.data.parents?.[0] || 'root';
    } catch (error) {
      this.logger.warn(`Could not get parent folder, using root`);
      return 'root';
    }
  }

  /**
   * Convert relative URL to absolute URL
   */
  private convertToAbsoluteUrl(url: string): string {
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

  /**
   * Get image file extension from URL or content-type
   */
  private getImageExtension(url: string, contentType: string): string {
    // Try to get from URL first
    const urlMatch = url.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);
    if (urlMatch) {
      return urlMatch[1].toLowerCase();
    }

    // Get from content-type
    const typeMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/bmp': 'bmp',
    };

    return typeMap[contentType.toLowerCase()] || 'jpg';
  }

  /**
   * Get document URL
   */
  getDocumentUrl(docId: string): string {
    return `https://docs.google.com/document/d/${docId}/edit`;
  }

  /**
   * Share document với user
   */
  async shareDocument(
    docId: string,
    email: string,
    role: 'reader' | 'writer' = 'reader',
  ): Promise<void> {
    try {
      await this.drive.permissions.create({
        fileId: docId,
        requestBody: {
          type: 'user',
          role: role,
          emailAddress: email,
        },
        sendNotificationEmail: true,
      });

      this.logger.log(`✅ Shared document with ${email}`);
    } catch (error) {
      this.logger.error('❌ Failed to share document:', error.message);
    }
  }

  /**
   * Export Google Doc as PDF and upload to Drive
   */
  async exportDocAsPDF(
    docId: string,
    fileName: string,
    outputFolderId: string,
  ): Promise<{ fileId: string; downloadUrl: string }> {
    try {
      this.logger.log(`📥 Exporting document ${docId} as PDF...`);

      // 1. Export Google Doc as PDF
      const response = await this.drive.files.export(
        {
          fileId: docId,
          mimeType: 'application/pdf',
          supportsAllDrives: true,
        },
        { responseType: 'stream' },
      );

      // 2. Buffer the PDF stream
      const chunks: Buffer[] = [];
      for await (const chunk of response.data) {
        chunks.push(Buffer.from(chunk));
      }
      const pdfBuffer = Buffer.concat(chunks);

      this.logger.log(`✅ PDF exported (${pdfBuffer.length} bytes)`);

      // 3. Upload PDF to Drive
      this.logger.log(`📤 Uploading PDF to Drive folder: ${outputFolderId}`);

      const uploadResponse = await this.drive.files.create({
        supportsAllDrives: true,
        requestBody: {
          name: `${fileName}.pdf`,
          parents: [outputFolderId],
          mimeType: 'application/pdf',
        },
        media: {
          mimeType: 'application/pdf',
          body: require('stream').Readable.from(pdfBuffer),
        },
        fields: 'id, webViewLink, webContentLink',
      });

      const pdfFileId = uploadResponse.data.id;

      // 4. Make file accessible (anyone with link can view)
      await this.drive.permissions.create({
        fileId: pdfFileId,
        supportsAllDrives: true,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      // 5. Get download URL
      const downloadUrl = `https://drive.google.com/uc?export=download&id=${pdfFileId}`;

      this.logger.log(`✅ PDF uploaded: ${pdfFileId}`);
      this.logger.log(`🔗 Download URL: ${downloadUrl}`);

      return {
        fileId: pdfFileId,
        downloadUrl,
      };
    } catch (error) {
      this.logger.error('❌ Failed to export PDF:', error.message);
      throw error;
    }
  }

  /**
   * Export Google Doc as DOCX and upload to Drive
   */
  async exportDocAsDOCX(
    docId: string,
    fileName: string,
    outputFolderId: string,
  ): Promise<{ fileId: string; downloadUrl: string }> {
    try {
      this.logger.log(`📥 Exporting document ${docId} as DOCX...`);

      // 1. Export Google Doc as DOCX
      const response = await this.drive.files.export(
        {
          fileId: docId,
          mimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          supportsAllDrives: true,
        },
        { responseType: 'stream' },
      );

      // 2. Buffer the DOCX stream
      const chunks: Buffer[] = [];
      for await (const chunk of response.data) {
        chunks.push(Buffer.from(chunk));
      }
      const docxBuffer = Buffer.concat(chunks);

      this.logger.log(`✅ DOCX exported (${docxBuffer.length} bytes)`);

      // 3. Upload DOCX to Drive
      this.logger.log(`📤 Uploading DOCX to Drive folder: ${outputFolderId}`);

      const uploadResponse = await this.drive.files.create({
        supportsAllDrives: true,
        requestBody: {
          name: `${fileName}.docx`,
          parents: [outputFolderId],
          mimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        },
        media: {
          mimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          body: require('stream').Readable.from(docxBuffer),
        },
        fields: 'id, webViewLink, webContentLink',
      });

      const docxFileId = uploadResponse.data.id;

      // 4. Make file accessible (anyone with link can view)
      await this.drive.permissions.create({
        fileId: docxFileId,
        supportsAllDrives: true,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      // 5. Get download URL
      const downloadUrl = `https://drive.google.com/uc?export=download&id=${docxFileId}`;

      this.logger.log(`✅ DOCX uploaded: ${docxFileId}`);
      this.logger.log(`🔗 Download URL: ${downloadUrl}`);

      return {
        fileId: docxFileId,
        downloadUrl,
      };
    } catch (error) {
      this.logger.error('❌ Failed to export DOCX:', error.message);
      throw error;
    }
  }

  /**
   * Grant editor permission to a user for a document
   * This allows the user to edit the Google Doc directly
   */
  async grantEditorPermission(docId: string, userEmail: string): Promise<void> {
    try {
      this.logger.log(
        `🔑 Granting editor permission to ${userEmail} for doc ${docId}`,
      );

      await this.drive.permissions.create({
        fileId: docId,
        requestBody: {
          role: 'writer',
          type: 'user',
          emailAddress: userEmail,
        },
        sendNotificationEmail: false, // Không gửi email thông báo
        supportsAllDrives: true,
      });

      this.logger.log(`✅ Editor permission granted to ${userEmail}`);
    } catch (error) {
      this.logger.error(
        `❌ Failed to grant editor permission to ${userEmail}:`,
        error.message,
      );
      // Don't throw - continue even if permission fails
      // The doc is still accessible via link
    }
  }

  /**
   * Delete temporary Google Doc after export
   */
  async deleteDocument(docId: string): Promise<void> {
    try {
      await this.drive.files.delete({
        fileId: docId,
        supportsAllDrives: true,
      });
      this.logger.log(`🗑️ Temporary document deleted: ${docId}`);
    } catch (error) {
      this.logger.warn(`⚠️ Failed to delete document ${docId}:`, error.message);
    }
  }

  /**
   * List all files in a folder
   */
  async listFilesInFolder(folderId: string): Promise<any[]> {
    try {
      const response = await this.drive.files.list({
        q: `'${folderId}' in parents and trashed=false`,
        fields: 'files(id, name, size, createdTime, mimeType)',
        orderBy: 'createdTime desc',
        pageSize: 1000,
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
      });

      return response.data.files || [];
    } catch (error) {
      this.logger.error('❌ Failed to list files:', error.message);
      throw error;
    }
  }

  /**
   * Delete old files from folder (keep only N most recent)
   */
  async cleanupOldFiles(
    folderId: string,
    keepCount: number = 10,
  ): Promise<number> {
    try {
      this.logger.log(`🧹 Starting cleanup of folder: ${folderId}`);

      const files = await this.listFilesInFolder(folderId);
      this.logger.log(`Found ${files.length} files`);

      if (files.length <= keepCount) {
        this.logger.log(`No cleanup needed (${files.length} <= ${keepCount})`);
        return 0;
      }

      // Delete old files (keep only keepCount most recent)
      const filesToDelete = files.slice(keepCount);
      let deletedCount = 0;

      for (const file of filesToDelete) {
        try {
          await this.drive.files.delete({
            fileId: file.id,
            supportsAllDrives: true,
          });
          deletedCount++;
          this.logger.log(`🗑️ Deleted: ${file.name}`);
        } catch (error) {
          this.logger.warn(`Failed to delete ${file.name}:`, error.message);
        }
      }

      this.logger.log(`✅ Cleanup completed: ${deletedCount} files deleted`);
      return deletedCount;
    } catch (error) {
      this.logger.error('❌ Cleanup failed:', error.message);
      throw error;
    }
  }

  /**
   * Delete all files in folder
   */
  async deleteAllFilesInFolder(folderId: string): Promise<number> {
    try {
      this.logger.log(`🧹 Deleting all files in folder: ${folderId}`);

      const files = await this.listFilesInFolder(folderId);
      let deletedCount = 0;

      for (const file of files) {
        try {
          await this.drive.files.delete({
            fileId: file.id,
            supportsAllDrives: true,
          });
          deletedCount++;
          this.logger.log(`🗑️ Deleted: ${file.name}`);
        } catch (error) {
          this.logger.warn(`Failed to delete ${file.name}:`, error.message);
        }
      }

      this.logger.log(`✅ Deleted ${deletedCount} files`);
      return deletedCount;
    } catch (error) {
      this.logger.error('❌ Failed to delete all files:', error.message);
      throw error;
    }
  }

  /**
   * Format value để hiển thị
   */
  private formatValue(value: any): string {
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? 'Có' : 'Không';
    if (typeof value === 'number') {
      return value.toLocaleString('vi-VN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 4,
      });
    }
    return String(value);
  }

  /**
   * Insert grouped table với merge cells cho group headers
   *
   * Đây là phiên bản cải tiến cho bảng EMISSION_SOURCES (Hình 1)
   * - Merge cells cho group header row
   * - Merge vertical cells cho cột "Phân loại" nếu giống nhau
   */
  async insertGroupedTableWithMerge(
    docId: string,
    marker: string,
    groups: Array<{
      header: string;
      rows: any[][];
    }>,
    tableHeaders: string[],
  ): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Marker not found: ${marker}`);
        return;
      }

      // Calculate total rows
      const totalRows = groups.reduce(
        (sum, group) => sum + group.rows.length + 1,
        0,
      ); // +1 cho header của mỗi group
      const columnCount = tableHeaders.length;

      this.logger.log(
        `📍 Found marker ${marker} at position ${markerPosition}`,
      );
      this.logger.log(
        `📊 Creating grouped table with merge: ${columnCount} columns x ${totalRows + 1} rows`,
      );

      const requests = [
        // Xóa marker
        {
          deleteContentRange: {
            range: {
              startIndex: markerPosition,
              endIndex: markerPosition + marker.length,
            },
          },
        },
        // Insert table
        {
          insertTable: {
            rows: totalRows + 1, // +1 cho table header
            columns: columnCount,
            location: {
              index: markerPosition,
            },
          },
        },
      ];

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests },
      });

      // Fetch document và tìm table tại vị trí vừa insert
      const doc = await this.docs.documents.get({ documentId: docId });
      const table = this.findTableAtPosition(
        doc.data.body.content,
        markerPosition,
      );

      if (!table) {
        this.logger.warn('⚠️ Grouped table not found after insertion');
        return;
      }

      // Fill grouped data (không merge vertical cells cho giờ)
      await this.fillGroupedTableDataDirect(
        docId,
        table,
        tableHeaders,
        groups,
        totalRows + 1,
      );

      // Merge group header cells
      await this.mergeGroupHeaderCells(
        docId,
        marker,
        tableHeaders.length,
        groups,
      );

      this.logger.log(`✅ Inserted grouped table with merge at ${marker}`);
    } catch (error) {
      this.logger.error(
        `❌ Failed to insert grouped table with merge:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Merge các cell trong group header row (merge toàn bộ row thành 1 cell)
   */
  private async mergeGroupHeaderCells(
    docId: string,
    marker: string,
    columnCount: number,
    groups: Array<{ header: string; rows: any[][] }>,
  ): Promise<void> {
    try {
      // Fetch document mới nhất
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      // Tìm table (phải tìm dựa trên kích thước đúng)
      const totalRows =
        groups.reduce((sum, group) => sum + group.rows.length + 1, 0) + 1;
      let targetTable = null;
      let tableStartIndex = 0;

      for (const element of content) {
        if (
          element.table &&
          element.table.tableRows.length === totalRows &&
          element.table.tableRows[0].tableCells.length === columnCount
        ) {
          targetTable = element.table;
          tableStartIndex = element.startIndex;
        }
      }

      if (!targetTable) {
        this.logger.warn('⚠️ Table not found for merging');
        return;
      }

      const mergeRequests = [];

      // Tính toán vị trí của các group header rows
      let currentRowIdx = 1; // Skip table header
      for (const group of groups) {
        // Merge tất cả cells trong row này thành 1 cell
        if (columnCount > 1) {
          mergeRequests.push({
            mergeTableCells: {
              tableRange: {
                tableCellLocation: {
                  tableStartLocation: { index: tableStartIndex },
                  rowIndex: currentRowIdx,
                  columnIndex: 0,
                },
                rowSpan: 1,
                columnSpan: columnCount,
              },
            },
          });
        }
        currentRowIdx += group.rows.length + 1;
      }

      if (mergeRequests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId: docId,
          requestBody: { requests: mergeRequests },
        });
        this.logger.log(`✅ Merged ${mergeRequests.length} group header rows`);
      }
    } catch (error) {
      this.logger.warn('⚠️ Failed to merge group header cells:', error.message);
    }
  }

  /**
   * Insert table với 2 row headers (cho GHG_DETAIL - Hình 2, GHG_DETAIL_SCOPE1 - Hình 5)
   *
   * Cấu trúc:
   * - Row 1: Header chính với một số cột merge
   * - Row 2: Sub-headers
   * - Sau đó là group headers + data rows
   */
  async insertTableWithTwoRowHeader(
    docId: string,
    marker: string,
    headerRow1: Array<{ text: string; colspan: number }>,
    headerRow2: string[],
    groups: Array<{
      header: string;
      rows: any[][];
    }>,
  ): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Marker not found: ${marker}`);
        return;
      }

      // Calculate dimensions
      const columnCount = headerRow2.length;
      const totalDataRows = groups.reduce(
        (sum, group) => sum + group.rows.length + 1,
        0,
      ); // +1 cho header của mỗi group
      const totalRows = 2 + totalDataRows; // 2 header rows + data

      this.logger.log(
        `📍 Found marker ${marker} at position ${markerPosition}`,
      );
      this.logger.log(
        `📊 Creating table with 2-row header: ${columnCount} columns x ${totalRows} rows`,
      );

      const requests = [
        // Xóa marker
        {
          deleteContentRange: {
            range: {
              startIndex: markerPosition,
              endIndex: markerPosition + marker.length,
            },
          },
        },
        // Insert table
        {
          insertTable: {
            rows: totalRows,
            columns: columnCount,
            location: {
              index: markerPosition,
            },
          },
        },
      ];

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests },
      });

      // Fetch document và tìm table
      const doc = await this.docs.documents.get({ documentId: docId });
      const table = this.findTableAtPosition(
        doc.data.body.content,
        markerPosition,
      );

      if (!table) {
        this.logger.warn('⚠️ Table not found after insertion');
        return;
      }

      // Fill data
      await this.fillTwoRowHeaderTableData(
        docId,
        table,
        headerRow1,
        headerRow2,
        groups,
        totalRows,
      );

      // Merge cells
      await this.mergeTwoRowHeaderCells(
        docId,
        columnCount,
        totalRows,
        headerRow1,
        groups,
      );

      this.logger.log(`✅ Inserted table with 2-row header at ${marker}`);
    } catch (error) {
      this.logger.error(
        `❌ Failed to insert table with 2-row header:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Fill dữ liệu cho bảng 2-row header
   */
  private async fillTwoRowHeaderTableData(
    docId: string,
    table: any,
    headerRow1: Array<{ text: string; colspan: number }>,
    headerRow2: string[],
    groups: Array<{ header: string; rows: any[][] }>,
    totalRows: number,
  ): Promise<void> {
    try {
      const cells: Array<{
        startIndex: number;
        text: string;
        isHeader: boolean;
        isGroupHeader: boolean;
      }> = [];

      // Row 0: Header row 1 (chỉ fill text vào cell đầu của mỗi merge group)
      let colIdx = 0;
      for (const headerItem of headerRow1) {
        if (headerItem.text && headerItem.text.trim()) {
          const cell = table.tableRows[0].tableCells[colIdx];
          if (cell && cell.content && cell.content[0]) {
            cells.push({
              startIndex: cell.content[0].startIndex,
              text: headerItem.text,
              isHeader: true,
              isGroupHeader: false,
            });
          }
        }
        colIdx += headerItem.colspan;
      }

      // Row 1: Header row 2
      headerRow2.forEach((header, idx) => {
        if (header && header.trim()) {
          const cell = table.tableRows[1].tableCells[idx];
          if (cell && cell.content && cell.content[0]) {
            cells.push({
              startIndex: cell.content[0].startIndex,
              text: header,
              isHeader: true,
              isGroupHeader: false,
            });
          }
        }
      });

      // Group data (starting from row 2)
      let currentRowIndex = 2;
      for (const group of groups) {
        // Group header
        const groupHeaderRow = table.tableRows[currentRowIndex];
        if (groupHeaderRow) {
          const firstCell = groupHeaderRow.tableCells[0];
          if (firstCell && firstCell.content && firstCell.content[0]) {
            cells.push({
              startIndex: firstCell.content[0].startIndex,
              text: group.header,
              isHeader: false,
              isGroupHeader: true,
            });
          }
        }
        currentRowIndex++;

        // Data rows
        for (const row of group.rows) {
          const tableRow = table.tableRows[currentRowIndex];
          if (!tableRow) {
            currentRowIndex++;
            continue;
          }

          row.forEach((cellValue, idx) => {
            const text = this.formatValue(cellValue);
            if (text && text.trim()) {
              const cell = tableRow.tableCells[idx];
              if (cell && cell.content && cell.content[0]) {
                cells.push({
                  startIndex: cell.content[0].startIndex,
                  text,
                  isHeader: false,
                  isGroupHeader: false,
                });
              }
            }
          });

          currentRowIndex++;
        }
      }

      if (cells.length === 0) return;

      // Sort và insert
      cells.sort((a, b) => b.startIndex - a.startIndex);

      const insertRequests = cells.map((cell) => ({
        insertText: {
          location: { index: cell.startIndex },
          text: cell.text,
        },
      }));

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests: insertRequests },
      });

      this.logger.log(`✅ Filled ${cells.length} cells in 2-row header table`);
    } catch (error) {
      this.logger.error('❌ Failed to fill 2-row header table:', error.message);
      throw error;
    }
  }

  /**
   * Merge cells cho bảng 2-row header
   */
  private async mergeTwoRowHeaderCells(
    docId: string,
    columnCount: number,
    totalRows: number,
    headerRow1: Array<{ text: string; colspan: number }>,
    groups: Array<{ header: string; rows: any[][] }>,
  ): Promise<void> {
    try {
      // Fetch document mới nhất
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      // Tìm table
      let targetTable = null;
      let tableStartIndex = 0;

      for (const element of content) {
        if (
          element.table &&
          element.table.tableRows.length === totalRows &&
          element.table.tableRows[0].tableCells.length === columnCount
        ) {
          targetTable = element.table;
          tableStartIndex = element.startIndex;
        }
      }

      if (!targetTable) {
        this.logger.warn('⚠️ Table not found for merging');
        return;
      }

      const mergeRequests = [];

      // Merge cells trong header row 1 (theo colspan)
      let colIdx = 0;
      for (const headerItem of headerRow1) {
        if (headerItem.colspan > 1) {
          mergeRequests.push({
            mergeTableCells: {
              tableRange: {
                tableCellLocation: {
                  tableStartLocation: { index: tableStartIndex },
                  rowIndex: 0,
                  columnIndex: colIdx,
                },
                rowSpan: 1,
                columnSpan: headerItem.colspan,
              },
            },
          });
        }
        colIdx += headerItem.colspan;
      }

      // Merge group header rows
      let currentRowIdx = 2; // Skip 2 header rows
      for (const group of groups) {
        if (columnCount > 1) {
          mergeRequests.push({
            mergeTableCells: {
              tableRange: {
                tableCellLocation: {
                  tableStartLocation: { index: tableStartIndex },
                  rowIndex: currentRowIdx,
                  columnIndex: 0,
                },
                rowSpan: 1,
                columnSpan: columnCount,
              },
            },
          });
        }
        currentRowIdx += group.rows.length + 1;
      }

      if (mergeRequests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId: docId,
          requestBody: { requests: mergeRequests },
        });
        this.logger.log(`✅ Merged ${mergeRequests.length} cell ranges`);
      }

      // Style headers
      await this.styleTwoRowHeaderTable(docId, columnCount, totalRows, groups);
    } catch (error) {
      this.logger.warn('⚠️ Failed to merge cells:', error.message);
    }
  }

  /**
   * Style cho bảng 2-row header
   */
  private async styleTwoRowHeaderTable(
    docId: string,
    columnCount: number,
    totalRows: number,
    groups: Array<{ header: string; rows: any[][] }>,
  ): Promise<void> {
    try {
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      let targetTable = null;
      for (const element of content) {
        if (
          element.table &&
          element.table.tableRows.length === totalRows &&
          element.table.tableRows[0].tableCells.length === columnCount
        ) {
          targetTable = element.table;
        }
      }

      if (!targetTable) return;

      const styleRequests = [];

      // Style header row 1 & 2 (bold)
      for (let rowIdx = 0; rowIdx <= 1; rowIdx++) {
        const headerRow = targetTable.tableRows[rowIdx];
        for (const cell of headerRow.tableCells) {
          if (cell && cell.content) {
            for (const contentElement of cell.content) {
              if (
                contentElement.paragraph &&
                contentElement.paragraph.elements
              ) {
                for (const textElement of contentElement.paragraph.elements) {
                  if (
                    textElement.textRun &&
                    textElement.textRun.content.trim()
                  ) {
                    styleRequests.push({
                      updateTextStyle: {
                        range: {
                          startIndex: textElement.startIndex,
                          endIndex: textElement.endIndex,
                        },
                        textStyle: { bold: true },
                        fields: 'bold',
                      },
                    });
                  }
                }
              }
            }
          }
        }
      }

      // Style group headers (bold)
      let currentRowIdx = 2;
      for (const group of groups) {
        const groupRow = targetTable.tableRows[currentRowIdx];
        if (groupRow) {
          const firstCell = groupRow.tableCells[0];
          if (firstCell && firstCell.content) {
            for (const contentElement of firstCell.content) {
              if (
                contentElement.paragraph &&
                contentElement.paragraph.elements
              ) {
                for (const textElement of contentElement.paragraph.elements) {
                  if (
                    textElement.textRun &&
                    textElement.textRun.content.trim()
                  ) {
                    styleRequests.push({
                      updateTextStyle: {
                        range: {
                          startIndex: textElement.startIndex,
                          endIndex: textElement.endIndex,
                        },
                        textStyle: { bold: true },
                        fields: 'bold',
                      },
                    });
                  }
                }
              }
            }
          }
        }
        currentRowIdx += group.rows.length + 1;
      }

      if (styleRequests.length > 0) {
        const chunkSize = 100;
        for (let i = 0; i < styleRequests.length; i += chunkSize) {
          const chunk = styleRequests.slice(i, i + chunkSize);
          await this.docs.documents.batchUpdate({
            documentId: docId,
            requestBody: { requests: chunk },
          });
        }
      }
    } catch (error) {
      this.logger.warn('⚠️ Failed to style 2-row header table:', error.message);
    }
  }

  /**
   * Insert simple table với 2 row header (không có groups) - cho GHG_DETAIL_SCOPE1 riêng
   */
  async insertSimpleTableWithTwoRowHeader(
    docId: string,
    marker: string,
    headerRow1: Array<{ text: string; colspan: number }>,
    headerRow2: string[],
    rows: any[][],
  ): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Marker not found: ${marker}`);
        return;
      }

      const columnCount = headerRow2.length;
      const totalRows = 2 + rows.length; // 2 header rows + data rows

      this.logger.log(
        `📍 Found marker ${marker} at position ${markerPosition}`,
      );
      this.logger.log(
        `📊 Creating simple table with 2-row header: ${columnCount} columns x ${totalRows} rows`,
      );

      const requests = [
        {
          deleteContentRange: {
            range: {
              startIndex: markerPosition,
              endIndex: markerPosition + marker.length,
            },
          },
        },
        {
          insertTable: {
            rows: totalRows,
            columns: columnCount,
            location: { index: markerPosition },
          },
        },
      ];

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests },
      });

      // Fetch table
      const doc = await this.docs.documents.get({ documentId: docId });
      const table = this.findTableAtPosition(
        doc.data.body.content,
        markerPosition,
      );

      if (!table) {
        this.logger.warn('⚠️ Table not found after insertion');
        return;
      }

      // Fill data
      await this.fillSimpleTwoRowHeaderTableData(
        docId,
        table,
        headerRow1,
        headerRow2,
        rows,
      );

      // Merge header cells
      await this.mergeSimpleTwoRowHeaderCells(
        docId,
        columnCount,
        totalRows,
        headerRow1,
      );

      this.logger.log(
        `✅ Inserted simple table with 2-row header at ${marker}`,
      );
    } catch (error) {
      this.logger.error(
        `❌ Failed to insert simple table with 2-row header:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Fill data cho simple 2-row header table
   */
  private async fillSimpleTwoRowHeaderTableData(
    docId: string,
    table: any,
    headerRow1: Array<{ text: string; colspan: number }>,
    headerRow2: string[],
    rows: any[][],
  ): Promise<void> {
    try {
      const cells: Array<{
        startIndex: number;
        text: string;
        isHeader: boolean;
      }> = [];

      // Row 0: Header row 1
      let colIdx = 0;
      for (const headerItem of headerRow1) {
        if (headerItem.text && headerItem.text.trim()) {
          const cell = table.tableRows[0].tableCells[colIdx];
          if (cell && cell.content && cell.content[0]) {
            cells.push({
              startIndex: cell.content[0].startIndex,
              text: headerItem.text,
              isHeader: true,
            });
          }
        }
        colIdx += headerItem.colspan;
      }

      // Row 1: Header row 2
      headerRow2.forEach((header, idx) => {
        if (header && header.trim()) {
          const cell = table.tableRows[1].tableCells[idx];
          if (cell && cell.content && cell.content[0]) {
            cells.push({
              startIndex: cell.content[0].startIndex,
              text: header,
              isHeader: true,
            });
          }
        }
      });

      // Data rows
      rows.forEach((row, rowIndex) => {
        const tableRow = table.tableRows[rowIndex + 2];
        if (!tableRow) return;

        row.forEach((cellValue, idx) => {
          const text = this.formatValue(cellValue);
          if (text && text.trim()) {
            const cell = tableRow.tableCells[idx];
            if (cell && cell.content && cell.content[0]) {
              cells.push({
                startIndex: cell.content[0].startIndex,
                text,
                isHeader: false,
              });
            }
          }
        });
      });

      if (cells.length === 0) return;

      cells.sort((a, b) => b.startIndex - a.startIndex);

      const insertRequests = cells.map((cell) => ({
        insertText: {
          location: { index: cell.startIndex },
          text: cell.text,
        },
      }));

      await this.docs.documents.batchUpdate({
        documentId: docId,
        requestBody: { requests: insertRequests },
      });

      this.logger.log(`✅ Filled ${cells.length} cells`);
    } catch (error) {
      this.logger.error(
        '❌ Failed to fill simple 2-row header table:',
        error.message,
      );
      throw error;
    }
  }

  /**
   * Merge cells cho simple 2-row header table
   */
  private async mergeSimpleTwoRowHeaderCells(
    docId: string,
    columnCount: number,
    totalRows: number,
    headerRow1: Array<{ text: string; colspan: number }>,
  ): Promise<void> {
    try {
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      let tableStartIndex = 0;
      for (const element of content) {
        if (
          element.table &&
          element.table.tableRows.length === totalRows &&
          element.table.tableRows[0].tableCells.length === columnCount
        ) {
          tableStartIndex = element.startIndex;
          break;
        }
      }

      const mergeRequests = [];
      let colIdx = 0;
      for (const headerItem of headerRow1) {
        if (headerItem.colspan > 1) {
          mergeRequests.push({
            mergeTableCells: {
              tableRange: {
                tableCellLocation: {
                  tableStartLocation: { index: tableStartIndex },
                  rowIndex: 0,
                  columnIndex: colIdx,
                },
                rowSpan: 1,
                columnSpan: headerItem.colspan,
              },
            },
          });
        }
        colIdx += headerItem.colspan;
      }

      if (mergeRequests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId: docId,
          requestBody: { requests: mergeRequests },
        });
      }

      // Style header rows
      await this.styleSimpleTwoRowHeaderTable(docId, columnCount, totalRows);
    } catch (error) {
      this.logger.warn(
        '⚠️ Failed to merge simple 2-row header cells:',
        error.message,
      );
    }
  }

  /**
   * Style cho simple 2-row header table
   */
  private async styleSimpleTwoRowHeaderTable(
    docId: string,
    columnCount: number,
    totalRows: number,
  ): Promise<void> {
    try {
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      let targetTable = null;
      for (const element of content) {
        if (
          element.table &&
          element.table.tableRows.length === totalRows &&
          element.table.tableRows[0].tableCells.length === columnCount
        ) {
          targetTable = element.table;
        }
      }

      if (!targetTable) return;

      const styleRequests = [];

      for (let rowIdx = 0; rowIdx <= 1; rowIdx++) {
        const headerRow = targetTable.tableRows[rowIdx];
        for (const cell of headerRow.tableCells) {
          if (cell && cell.content) {
            for (const contentElement of cell.content) {
              if (
                contentElement.paragraph &&
                contentElement.paragraph.elements
              ) {
                for (const textElement of contentElement.paragraph.elements) {
                  if (
                    textElement.textRun &&
                    textElement.textRun.content.trim()
                  ) {
                    styleRequests.push({
                      updateTextStyle: {
                        range: {
                          startIndex: textElement.startIndex,
                          endIndex: textElement.endIndex,
                        },
                        textStyle: { bold: true },
                        fields: 'bold',
                      },
                    });
                  }
                }
              }
            }
          }
        }
      }

      if (styleRequests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId: docId,
          requestBody: { requests: styleRequests },
        });
      }
    } catch (error) {
      this.logger.warn(
        '⚠️ Failed to style simple 2-row header table:',
        error.message,
      );
    }
  }
}
