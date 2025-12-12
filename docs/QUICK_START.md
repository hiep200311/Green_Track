# ⚡ Quick Start Guide

## Bắt Đầu Nhanh (Cho Người Mới Clone Repo)

### 1. Clone Repository
```powershell
git clone <REPO_URL>
cd green-track
```

### 2. Cài Đặt Dependencies
```powershell
npm install
```

### 3. Setup Environment Variables
```powershell
# Copy file .env.example
cp apps/admin-dashboard/.env.example apps/admin-dashboard/.env

# Mở và chỉnh sửa nếu cần
notepad apps/admin-dashboard/.env
```

### 4. Chạy Development Server
```powershell
# Chỉ frontend
npm run dev

# Hoặc dùng NX trực tiếp
npx nx serve admin-dashboard

# Cả frontend + backend
npx nx run-many --target=serve --projects=api,admin-dashboard
```

### 5. Mở Trình Duyệt
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

---

## 📁 Cấu Trúc Project

```
green-track/
├── apps/
│   ├── admin-dashboard/    # Frontend React + Vite
│   │   ├── src/
│   │   ├── .env           # Config (không commit)
│   │   ├── .env.example   # Template
│   │   └── package.json
│   └── api/               # Backend NestJS
├── libs/                  # Shared libraries
├── nx.json               # NX config
└── package.json          # Root dependencies
```

---

## 🔨 Commands Thường Dùng

```powershell
# Development
npm run dev              # Chạy frontend
npm run dev:api         # Chạy backend
npm run dev:all         # Chạy cả hai

# Build
npm run build           # Build frontend
npm run build:all       # Build tất cả

# Linting
npm run lint            # Lint tất cả

# Xem dependency graph
npm run graph

# Reset cache khi có lỗi
npx nx reset
```

---

## ❓ Gặp Lỗi?

Xem file [MERGE_GUIDE.md](./MERGE_GUIDE.md) section "Xử Lý Lỗi Thường Gặp"

hoặc chạy:
```powershell
# Xóa và cài lại
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```
