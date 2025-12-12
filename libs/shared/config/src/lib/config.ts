// ==========================================
// DATABASE CONFIG
// ==========================================

export const databaseConfig = () => ({
  database: {
    host: process.env['DB_HOST'] || 'localhost',
    port: parseInt(process.env['DB_PORT'] || '3306', 10),
    name: process.env['DB_NAME'] || 'greentrack',
    user: process.env['DB_USER'] || 'root',
    password: process.env['DB_PASSWORD'] || '',
    url: process.env['DATABASE_URL'],
  },
});

// ==========================================
// APP CONFIG
// ==========================================

export const appConfig = () => ({
  app: {
    nodeEnv: process.env['NODE_ENV'] || 'development',
    port: parseInt(process.env['PORT'] || '3000', 10),
    apiPrefix: process.env['API_PREFIX'] || 'api/v1',
  },
});

// ==========================================
// JWT CONFIG
// ==========================================

export const jwtConfig = () => ({
  jwt: {
    secret: process.env['JWT_SECRET'] || 'default-secret-key',
    expiresIn: process.env['JWT_EXPIRES_IN'] || '7d',
    refreshSecret: process.env['JWT_REFRESH_SECRET'] || 'default-refresh-secret',
    refreshExpiresIn: process.env['JWT_REFRESH_EXPIRES_IN'] || '30d',
  },
});

// ==========================================
// CORS CONFIG
// ==========================================

export const corsConfig = () => ({
  cors: {
    origin: process.env['CORS_ORIGIN']?.split(',') || ['http://localhost:5173'],
    credentials: process.env['CORS_CREDENTIALS'] === 'true',
  },
});

// ==========================================
// RATE LIMIT CONFIG
// ==========================================

export const rateLimitConfig = () => ({
  rateLimit: {
    ttl: parseInt(process.env['RATE_LIMIT_TTL'] || '60', 10),
    limit: parseInt(process.env['RATE_LIMIT_MAX'] || '100', 10),
  },
});

// ==========================================
// COMBINED CONFIG
// ==========================================

export const allConfig = () => ({
  ...appConfig(),
  ...databaseConfig(),
  ...jwtConfig(),
  ...corsConfig(),
  ...rateLimitConfig(),
});
