import { Injectable } from '@nestjs/common';
import { extname } from 'path';
import { diskStorage } from 'multer';
import * as fs from 'fs';

@Injectable()
export class UploadService {
  // Configure multer storage
  static getMulterOptions() {
    return {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = './uploads/process-images';
          // Ensure directory exists
          if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          // Generate unique filename: timestamp-random-originalname
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `process-${uniqueSuffix}${ext}`;
          cb(null, filename);
        },
      }),
      fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new Error('Only image files are allowed!'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
    };
  }

  /**
   * Delete a file from the uploads directory
   * @param filename - The filename to delete (e.g., 'process-1234567890.jpg')
   */
  async deleteFile(filename: string): Promise<void> {
    if (!filename) return;

    const filePath = `./uploads/process-images/${filename}`;
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  /**
   * Extract filename from URL
   * @param url - The full URL (e.g., 'http://localhost:3000/uploads/process-1234567890.jpg')
   * @returns filename (e.g., 'process-1234567890.jpg')
   */
  getFilenameFromUrl(url: string): string {
    if (!url) return '';
    return url.split('/').pop() || '';
  }
}
