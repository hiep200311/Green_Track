/**
 * Green Track API
 * Production-ready NestJS backend with authentication, validation, and rate limiting
 */

// BigInt serialization - JSON doesn't support BigInt natively
// This allows BigInt to be serialized to string in JSON responses
(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString();
};

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app/app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);

  // Static files for uploads
  app.useStaticAssets(join(__dirname, '..', '..', '..', 'uploads'), {
    prefix: '/uploads',
  });

  // Global prefix
  const apiPrefix = configService.get<string>('app.apiPrefix') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  // CORS Configuration - Allow all origins in development for network sharing
  const nodeEnv = configService.get<string>('app.nodeEnv') || 'development';
  const corsOrigins = configService.get<string[]>('cors.origin') || [
    'http://localhost:5173',
    'http://localhost:4200',
  ];

  // In development, allow any origin for easier network sharing
  const corsConfig =
    nodeEnv === 'development'
      ? {
          origin: true, // Allow all origins in development
          credentials: true,
          methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization'],
        }
      : {
          origin: corsOrigins, // Use specific origins in production
          credentials: configService.get<boolean>('cors.credentials') || true,
          methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization'],
        };

  app.enableCors(corsConfig);

  // Security headers - allow cross-origin for images
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = configService.get<number>('app.port') || 3000;

  // Listen on all network interfaces (0.0.0.0) to allow connections from other machines
  await app.listen(port, '0.0.0.0');

  // Get local IP address for logging
  const os = require('os');
  const networkInterfaces = os.networkInterfaces();
  let localIP = 'localhost';

  for (const interfaceName in networkInterfaces) {
    const addresses = networkInterfaces[interfaceName];
    for (const addr of addresses) {
      if (addr.family === 'IPv4' && !addr.internal) {
        localIP = addr.address;
        break;
      }
    }
    if (localIP !== 'localhost') break;
  }

  Logger.log(`🚀 Application is running on:`);
  Logger.log(`   - Local:   http://localhost:${port}/${apiPrefix}`);
  Logger.log(`   - Network: http://${localIP}:${port}/${apiPrefix}`);
  Logger.log(`📊 Environment: ${nodeEnv}`);
  Logger.log(
    `🔐 CORS: ${nodeEnv === 'development' ? 'All origins allowed (development mode)' : `Specific origins: ${corsOrigins.join(', ')}`}`,
  );
}

bootstrap();
