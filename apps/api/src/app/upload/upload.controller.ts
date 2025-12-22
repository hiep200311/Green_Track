import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('process-image')
  @UseInterceptors(FileInterceptor('file', UploadService.getMulterOptions()))
  uploadProcessImage(
    @UploadedFile()
    file: {
      filename: string;
      originalname: string;
      size: number;
      mimetype: string;
    },
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Return the file URL
    const fileUrl = `/uploads/process-images/${file.filename}`;
    return {
      url: fileUrl,
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
    };
  }
}
