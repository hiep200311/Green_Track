# 🌱 Green Track - Nx Monorepo

Hệ thống quản lý phát thải khí nhà kính (Greenhouse Gas Tracking) được xây dựng theo kiến trúc **Monorepo** với **Nx**, **NestJS Backend**, **React Frontend**, **Prisma ORM**, và **MySQL**.

## 📋 Mục lục

- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Cài đặt](#-cài-đặt)
- [Development](#-development)
- [Database](#-database)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [CI/CD](#-cicd)

---

## 📁 Cấu trúc dự án

```
green-track/
├── apps/
│   ├── admin-dashboard/        # React Frontend (Vite)
│   ├── api/                    # NestJS Backend
│   └── api-e2e/                # E2E tests cho API
├── libs/
│   └── shared/
│       ├── types/              # Shared TypeScript types
│       ├── dtos/               # Data Transfer Objects
│       └── config/             # Shared configuration
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Seed data
├── docker/
│   └── mysql/init/             # MySQL init scripts
├── docker-compose.yml          # Docker services
├── nx.json                     # Nx workspace config
├── .gitlab-ci.yml              # GitLab CI/CD
├── ecosystem.config.js         # PM2 process manager
└── apache-config.conf          # Apache reverse proxy config
```

---

## 🛠 Yêu cầu hệ thống

- **Node.js**: v20.x hoặc mới hơn
- **npm**: v10.x hoặc mới hơn
- **Docker & Docker Compose**: Để chạy MySQL
- **Git**: Version control

---

## 📦 Cài đặt

### 1. Clone repository

```bash
git clone <your-repo-url>
cd green-track
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Copy file môi trường

```bash
cp .env.example .env
```

Chỉnh sửa `.env` theo môi trường của bạn.

### 4. Khởi động database với Docker

```bash
docker-compose up -d
```

### 5. Setup database

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed initial data
npm run prisma:seed
```

---

## 🚀 Development

### Chạy tất cả applications

```bash
# Frontend (Admin Dashboard)
npm run dev:admin

# Backend (API)
npm run dev:api
```

Frontend sẽ chạy tại: `http://localhost:5173`  
Backend API sẽ chạy tại: `http://localhost:3000/api/v1`

### Chạy với Nx

```bash
# Serve admin dashboard
nx serve admin-dashboard

# Serve API
nx serve api

# Chạy nhiều apps cùng lúc
nx run-many -t serve -p admin-dashboard api
```

---

## 🗄 Database

### Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Deploy migrations (production)
npm run prisma:migrate:deploy

# Reset database (development only)
npm run prisma:migrate:reset

# Seed database
npm run prisma:seed

# Open Prisma Studio (DB GUI)
npm run prisma:studio
```

### Test Credentials (sau khi seed)

```
Admin: admin@greentrack.com / password123
Manager: manager@greentrack.com / password123
User: user@greentrack.com / password123
```

### PhpMyAdmin

Truy cập: `http://localhost:8080`
- Server: `mysql`
- Username: `root`
- Password: `root_password` (theo `.env`)

---

## 🧪 Testing

```bash
# Run tests for affected projects
npm run test:affected

# Run all tests
nx run-many -t test

# Test coverage
nx run-many -t test --coverage
```

---

## 📦 Build

```bash
# Build affected projects
npm run build:affected

# Build specific app
npm run build:api
npm run build:admin

# Build all
nx run-many -t build
```

---

## 🚢 Deployment

### 1. Chuẩn bị Server (aaPanel)

#### Cài đặt PM2 globally

```bash
npm install -g pm2
```

#### Cài đặt Apache modules

```bash
# Enable required modules
a2enmod proxy proxy_http proxy_wstunnel rewrite headers ssl
```

### 2. Deploy Backend API

```bash
# Upload files lên server
scp -r dist/apps/api user@server:/path/to/deployment/
scp package.json user@server:/path/to/deployment/
scp .env.prod user@server:/path/to/deployment/.env

# SSH vào server
ssh user@server

cd /path/to/deployment

# Install production dependencies
npm install --production

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Start với PM2
pm2 start ecosystem.config.js --only greentrack-api-prod
pm2 save
pm2 startup
```

### 3. Deploy Frontend

```bash
# Upload frontend build
scp -r dist/apps/admin-dashboard/* user@server:/www/wwwroot/yourdomain.com/
```

### 4. Cấu hình Apache

Sử dụng file `apache-config.conf` trong repo. Trong aaPanel:
1. Vào **Website** → **Domain** của bạn
2. Chọn **Config**
3. Paste nội dung từ `apache-config.conf`
4. Restart Apache

---

## 🔄 CI/CD

### GitLab CI/CD Variables

Cần thiết lập các biến sau trong GitLab:

```
SSH_PRIVATE_KEY           # SSH key cho development server
SSH_PRIVATE_KEY_PROD      # SSH key cho production server
DEV_SERVER_IP             # IP development server
DEV_SERVER_USER           # SSH user development
DEV_DEPLOY_PATH           # Path deploy API (dev)
DEV_WEB_PATH              # Path deploy frontend (dev)
PROD_SERVER_IP            # IP production server
PROD_SERVER_USER          # SSH user production
PROD_DEPLOY_PATH          # Path deploy API (prod)
PROD_WEB_PATH             # Path deploy frontend (prod)
```

### Workflow

1. **Push to `develop`**: Trigger build và deploy tự động lên **Development**
2. **Push to `main`**: Trigger build và deploy **manual** lên **Production**
3. **Merge Request**: Chạy lint, test, và build affected projects

### Manual Deployment

```bash
# Development
nx affected -t build --base=origin/develop --head=HEAD

# Production
nx affected -t build --base=origin/main --head=HEAD --configuration=production
```

---

## 🔐 Security Features

✅ **JWT Authentication** với refresh tokens  
✅ **Role-based Access Control** (RBAC)  
✅ **Rate Limiting** (100 requests/60s)  
✅ **CORS** configuration  
✅ **Helmet** security headers  
✅ **Validation** pipes cho tất cả inputs  
✅ **Password hashing** với bcrypt  
✅ **Environment variables** validation

---

## 📚 API Documentation

### Authentication Endpoints

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me (Protected)
```

### Protected Routes

Tất cả routes khác yêu cầu JWT token trong header:

```http
Authorization: Bearer <your-token>
```

---

## 🛠 Useful Commands

```bash
# Xem dependency graph
nx graph

# Xem affected projects
nx affected:graph

# Lint affected
npm run lint:affected

# Format code
nx format:write

# Update Nx
npx nx migrate latest
```

---

## 📄 License

MIT

---

## 👥 Contributors

- **Your Team Name**

---

## 📞 Support

Nếu có vấn đề, vui lòng tạo issue trên GitLab hoặc liên hệ team.
