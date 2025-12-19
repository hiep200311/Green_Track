import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

@Injectable()
export class LocationService {
  private readonly logger = new Logger(LocationService.name);
  private provincesData: any[] = [];
  private readonly DATA_FILE_PATH = path.join(
    process.cwd(),
    'apps/api/src/app/location/data/provinces.json',
  );
  // Using the API endpoint commonly used for updated Vietnam administrative units
  // New API endpoint providing post-merger structure (after 1/7/2025)
  private readonly EXTERNAL_API_URL =
    'https://www.tinhthanhpho.com/api/v1/new-provinces';

  constructor() {
    this.initializeData();
  }

  private async initializeData() {
    this.loadFromLocalFile();
    await this.fetchAndSaveExternalData();
  }

  private loadFromLocalFile() {
    try {
      if (fs.existsSync(this.DATA_FILE_PATH)) {
        const fileContent = fs.readFileSync(this.DATA_FILE_PATH, 'utf-8');
        this.provincesData = JSON.parse(fileContent);
        this.logger.log(
          `Loaded ${this.provincesData.length} provinces/cities from local file`,
        );
      } else {
        this.logger.warn(
          `Local provinces data file not found at ${this.DATA_FILE_PATH}`,
        );
      }
    } catch (error) {
      this.logger.error('Failed to load provinces data from local file', error);
    }
  }

  private async fetchAndSaveExternalData() {
    try {
      this.logger.log(
        'Fetching updated location data from new external API...',
      );

      const response = await axios.get(this.EXTERNAL_API_URL, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'application/json',
        },
      });

      // Handle potentially different response structures
      let data = response.data;
      if (data && data.data && Array.isArray(data.data)) {
        data = data.data; // Some APIs wrap result in 'data' property
      }

      if (data && Array.isArray(data)) {
        // Validate structure: must have districts nested (depth=2 equivalent)
        const hasDistricts =
          data.length > 0 &&
          data[0].districts &&
          Array.isArray(data[0].districts);

        if (hasDistricts) {
          this.provincesData = data;
          this.logger.log(
            `Successfully fetched ${this.provincesData.length} provinces/cities from new API`,
          );
          this.saveToLocalFile(this.provincesData);
        } else {
          this.logger.warn(
            'New API data format mismatch: Missing nested "districts". keeping local cached data.',
          );
        }
      } else {
        this.logger.warn(
          'Unexpected data structure from new API',
          data ? Object.keys(data) : 'null',
        );
      }
    } catch (error) {
      this.logger.error(
        'Failed to fetch location data from external API',
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  private saveToLocalFile(data: any[]) {
    try {
      const dir = path.dirname(this.DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.DATA_FILE_PATH, JSON.stringify(data, null, 2));
      this.logger.log('Updated local provinces data file');
    } catch (error) {
      this.logger.error('Failed to save provinces data to local file', error);
    }
  }

  findAllProvinces() {
    return this.provincesData.map((p) => ({
      name: p.name,
      code: p.code,
      division_type: p.division_type,
      codename: p.codename,
      phone_code: p.phone_code,
      districts: p.districts, // Return districts as well, or create separate method
    }));
  }

  findOneProvince(code: number) {
    return this.provincesData.find((p) => p.code == code);
  }
}
