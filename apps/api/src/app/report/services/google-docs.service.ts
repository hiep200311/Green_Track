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
        process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH || 'google-service-account.json'
      );

      if (!fs.existsSync(keyFilePath)) {
        throw new Error(`Service account key not found: ${keyFilePath}`);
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
      throw error;
    }
  }

  /**
   * Copy template document
   */
  async copyTemplate(
    templateDocId: string,
    facilityName: string,
    reportYear: number,
    outputFolderId: string
  ): Promise<string> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      const newFileName = `BaoCao_KNK_${facilityName}_${reportYear}_${timestamp}`;

      const response = await this.drive.files.copy({
        fileId: templateDocId,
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
    placeholders: Record<string, any>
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
  async findMarkerPosition(docId: string, marker: string): Promise<number | null> {
    try {
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      for (const element of content) {
        if (element.paragraph) {
          for (const textElement of element.paragraph.elements || []) {
            if (textElement.textRun && textElement.textRun.content.includes(marker)) {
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
   * Insert table tại vị trí marker
   */
  async insertTableAtMarker(
    docId: string,
    marker: string,
    headers: string[],
    rows: any[][]
  ): Promise<void> {
    try {
      // 1. Tìm vị trí marker
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Marker not found: ${marker}`);
        return;
      }

      // 2. Tạo requests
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
        requestBody: { requests },
      });

      // 3. Điền dữ liệu vào table (cần fetch lại document để có table structure)
      await this.fillTableData(docId, markerPosition, headers, rows);

      this.logger.log(`✅ Inserted table at ${marker} (${rows.length} rows)`);
    } catch (error) {
      this.logger.error(`❌ Failed to insert table at ${marker}:`, error.message);
      throw error;
    }
  }

  /**
   * Điền dữ liệu vào table
   */
  private async fillTableData(
    docId: string,
    tableStartIndex: number,
    headers: string[],
    rows: any[][]
  ): Promise<void> {
    try {
      // Fetch document để lấy table structure
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      // Tìm table
      let table = null;
      for (const element of content) {
        if (
          element.table &&
          element.startIndex >= tableStartIndex &&
          element.startIndex < tableStartIndex + 100
        ) {
          table = element.table;
          break;
        }
      }

      if (!table) {
        this.logger.warn('⚠️ Table not found after insertion');
        return;
      }

      const requests = [];

      // Fill header row
      const headerRow = table.tableRows[0];
      headers.forEach((header, colIndex) => {
        const cell = headerRow.tableCells[colIndex];
        const cellStartIndex = cell.content[0].startIndex;

        requests.push({
          insertText: {
            location: { index: cellStartIndex },
            text: header,
          },
        });

        // Bold header
        requests.push({
          updateTextStyle: {
            range: {
              startIndex: cellStartIndex,
              endIndex: cellStartIndex + header.length,
            },
            textStyle: {
              bold: true,
            },
            fields: 'bold',
          },
        });
      });

      // Fill data rows
      rows.forEach((row, rowIndex) => {
        const tableRow = table.tableRows[rowIndex + 1];
        row.forEach((cellValue, colIndex) => {
          const cell = tableRow.tableCells[colIndex];
          const cellStartIndex = cell.content[0].startIndex;
          const text = this.formatValue(cellValue);

          requests.push({
            insertText: {
              location: { index: cellStartIndex },
              text: text,
            },
          });
        });
      });

      if (requests.length > 0) {
        await this.docs.documents.batchUpdate({
          documentId: docId,
          requestBody: { requests },
        });
      }
    } catch (error) {
      this.logger.error('❌ Failed to fill table data:', error.message);
      throw error;
    }
  }

  /**
   * Insert table với header grouping (cho Emission Sources)
   */
  async insertGroupedTable(
    docId: string,
    marker: string,
    groups: Array<{
      header: string;
      rows: any[][];
    }>
  ): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Marker not found: ${marker}`);
        return;
      }

      // Calculate total rows
      let totalRows = groups.reduce((sum, group) => sum + group.rows.length + 1, 0); // +1 cho header của mỗi group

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
            columns: 4, // Phân loại, Nguồn, Hoạt động, GHG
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

      // Fill grouped data
      await this.fillGroupedTableData(docId, markerPosition, groups);

      this.logger.log(`✅ Inserted grouped table at ${marker}`);
    } catch (error) {
      this.logger.error(`❌ Failed to insert grouped table:`, error.message);
      throw error;
    }
  }

  /**
   * Điền dữ liệu grouped table
   */
  private async fillGroupedTableData(
    docId: string,
    tableStartIndex: number,
    groups: Array<{ header: string; rows: any[][] }>
  ): Promise<void> {
    try {
      const doc = await this.docs.documents.get({ documentId: docId });
      const content = doc.data.body.content;

      let table = null;
      for (const element of content) {
        if (
          element.table &&
          element.startIndex >= tableStartIndex &&
          element.startIndex < tableStartIndex + 100
        ) {
          table = element.table;
          break;
        }
      }

      if (!table) return;

      const requests = [];
      let currentRowIndex = 0;

      // Fill table header
      const headers = ['Phân loại', 'Nguồn phát thải', 'Hoạt động/thiết bị', 'GHG phát sinh'];
      const headerRow = table.tableRows[currentRowIndex];
      headers.forEach((header, colIndex) => {
        const cell = headerRow.tableCells[colIndex];
        const cellStartIndex = cell.content[0].startIndex;
        requests.push({
          insertText: {
            location: { index: cellStartIndex },
            text: header,
          },
        });
        requests.push({
          updateTextStyle: {
            range: {
              startIndex: cellStartIndex,
              endIndex: cellStartIndex + header.length,
            },
            textStyle: { bold: true },
            fields: 'bold',
          },
        });
      });

      currentRowIndex++;

      // Fill groups
      for (const group of groups) {
        // Group header row (merge cells)
        const groupHeaderRow = table.tableRows[currentRowIndex];
        const firstCell = groupHeaderRow.tableCells[0];
        const cellStartIndex = firstCell.content[0].startIndex;

        requests.push({
          insertText: {
            location: { index: cellStartIndex },
            text: group.header,
          },
        });

        requests.push({
          updateTextStyle: {
            range: {
              startIndex: cellStartIndex,
              endIndex: cellStartIndex + group.header.length,
            },
            textStyle: {
              bold: true,
              backgroundColor: { color: { rgbColor: { red: 0.88, green: 0.88, blue: 0.88 } } },
            },
            fields: 'bold,backgroundColor',
          },
        });

        // Merge cells (Note: Google Docs API không support merge trực tiếp, cần workaround)

        currentRowIndex++;

        // Data rows
        for (const row of group.rows) {
          const tableRow = table.tableRows[currentRowIndex];
          row.forEach((cellValue, colIndex) => {
            const cell = tableRow.tableCells[colIndex];
            const cellStartIndex = cell.content[0].startIndex;
            const text = this.formatValue(cellValue);

            requests.push({
              insertText: {
                location: { index: cellStartIndex },
                text: text,
              },
            });
          });

          currentRowIndex++;
        }
      }

      if (requests.length > 0) {
        // Split into chunks (API có giới hạn số requests/batch)
        const chunkSize = 100;
        for (let i = 0; i < requests.length; i += chunkSize) {
          const chunk = requests.slice(i, i + chunkSize);
          await this.docs.documents.batchUpdate({
            documentId: docId,
            requestBody: { requests: chunk },
          });
        }
      }
    } catch (error) {
      this.logger.error('❌ Failed to fill grouped table:', error.message);
      throw error;
    }
  }

  /**
   * Insert image tại marker
   */
  async insertImageAtMarker(
    docId: string,
    marker: string,
    imageUrl: string
  ): Promise<void> {
    try {
      const markerPosition = await this.findMarkerPosition(docId, marker);
      if (markerPosition === null) {
        this.logger.warn(`⚠️ Image marker not found: ${marker}`);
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
            uri: imageUrl,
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
      this.logger.error(`❌ Failed to insert image at ${marker}:`, error.message);
      // Don't throw, just log
    }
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
  async shareDocument(docId: string, email: string, role: 'reader' | 'writer' = 'reader'): Promise<void> {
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
}
