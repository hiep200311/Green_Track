# 🔄 Hướng Dẫn Merge Frontend vào NX Monorepo

## 📋 Tổng Quan

Dự án ban đầu được tạo như một ứng dụng React + Vite độc lập, giờ cần merge vào NX monorepo để quản lý cùng backend. Hướng dẫn này giúp bạn thực hiện merge an toàn và tránh conflict.

---

## ⚠️ Vấn Đề Thường Gặp

### 1. **Node Modules bị commit**
- ❌ **Không bao giờ** commit thư mục `node_modules/`
- ✅ Chỉ commit `package.json` và `package-lock.json`
- ✅ File `.gitignore` đã được cấu hình để chặn `node_modules/`

### 2. **Conflict về cấu trúc thư mục**
- Frontend cũ: `admin-dashboard/` ở root
- NX structure: `apps/admin-dashboard/` trong monorepo
- Cần di chuyển code vào đúng vị trí

### 3. **Conflict về config files**
- `.gitignore`, `package.json`, `tsconfig.json` có thể conflict
- Cần merge thủ công và giữ cấu hình NX

---

## 🚀 Bước 1: Chuẩn Bị Trước Khi Merge

### 1.1. Backup Source Hiện Tại
```powershell
# Tạo nhánh backup
git checkout -b backup-frontend-original
git push origin backup-frontend-original

# Quay lại nhánh chính
git checkout main
```

### 1.2. Kiểm Tra Git Status
```powershell
# Đảm bảo working tree sạch
git status

# Nếu có file chưa commit
git add .
git commit -m "chore: save current work before merge"
```

### 1.3. Pull Code Backend NX Mới Nhất
```powershell
# Thêm remote của backend repo (nếu chưa có)
git remote add backend <URL_BACKEND_REPO>

# Pull code backend
git fetch backend
git checkout -b merge-nx-structure backend/main
```

---

## 🔧 Bước 2: Xử Lý Merge Conflicts

### 2.1. Bắt Đầu Merge
```powershell
# Merge nhánh frontend vào nhánh nx
git merge main
```

### 2.2. Giải Quyết Conflicts Phổ Biến

#### **A. Conflict: `.gitignore`**
```gitignore
# Giữ cả hai phần, kết hợp:

# === Frontend ignores ===
node_modules/
dist/
.env
.env.local
.DS_Store
Thumbs.db
npm-debug.log*
yarn-debug.log*

# === NX ignores ===
.nx/cache
.nx/workspace-data

# === Build outputs ===
apps/**/dist
libs/**/dist
```

#### **B. Conflict: Root `package.json`**
```json
{
  "name": "green-track-monorepo",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "nx serve admin-dashboard",
    "build": "nx build admin-dashboard",
    "test": "nx test",
    "lint": "nx lint"
  },
  "devDependencies": {
    "@nx/vite": "latest",
    "@nx/react": "latest",
    // ... thêm dependencies từ cả 2 bên
  }
}
```

**💡 Lưu ý:** Không giữ dependencies từ `admin-dashboard/package.json` - chúng sẽ nằm trong project config riêng.

#### **C. Conflict: `tsconfig.json`**
Giữ `tsconfig.base.json` của NX, extend trong project con:

```json
// apps/admin-dashboard/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    // ... config riêng của frontend
  }
}
```

### 2.3. Xử Lý File Trùng Lặp

#### **Nếu có 2 thư mục:**
- `/admin-dashboard/` (cũ)
- `/apps/admin-dashboard/` (mới)

```powershell
# Di chuyển code từ cũ sang mới (nếu cần)
# Chỉ copy nếu apps/admin-dashboard/ chưa có code

# Xóa thư mục cũ
Remove-Item -Recurse -Force admin-dashboard/
```

---

## 📦 Bước 3: Cấu Hình NX Workspace

### 3.1. Tạo/Cập Nhật `nx.json`
```json
{
  "extends": "nx/presets/npm.json",
  "tasksRunnerOptions": {
    "default": {
      "runner": "nx/tasks-runners/default",
      "options": {
        "cacheableOperations": ["build", "lint", "test"]
      }
    }
  },
  "targetDefaults": {
    "build": {
      "cache": true
    }
  }
}
```

### 3.2. Cấu Hình Project `apps/admin-dashboard/project.json`
```json
{
  "name": "admin-dashboard",
  "sourceRoot": "apps/admin-dashboard/src",
  "projectType": "application",
  "targets": {
    "serve": {
      "executor": "@nx/vite:dev-server",
      "options": {
        "buildTarget": "admin-dashboard:build"
      }
    },
    "build": {
      "executor": "@nx/vite:build",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/apps/admin-dashboard"
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint"
    }
  }
}
```

---

## 🎯 Bước 4: Cài Đặt Dependencies

### 4.1. Xóa Node Modules Cũ
```powershell
# Xóa tất cả node_modules
Remove-Item -Recurse -Force node_modules, apps/*/node_modules, admin-dashboard/node_modules -ErrorAction SilentlyContinue

# Xóa package-lock cũ
Remove-Item package-lock.json -ErrorAction SilentlyContinue
```

### 4.2. Cài Đặt NX CLI
```powershell
# Cài global (recommended)
npm install -g nx

# Hoặc dùng npx
npx nx
```

### 4.3. Cài Đặt Dependencies
```powershell
# Cài tất cả dependencies
npm install

# Nếu dùng Yarn
yarn install

# Nếu dùng pnpm
pnpm install
```

### 4.4. Cài Đặt NX Plugins
```powershell
# Thêm Vite plugin cho NX
npm install -D @nx/vite @nx/react

# Thêm các plugins khác nếu cần
npm install -D @nx/eslint-plugin @nx/jest
```

---

## ▶️ Bước 5: Chạy Ứng Dụng

### 5.1. Chạy Development Server
```powershell
# Chạy frontend
nx serve admin-dashboard

# Hoặc dùng npm script
npm run dev
```

### 5.2. Build Production
```powershell
# Build frontend
nx build admin-dashboard

# Build với cache
nx build admin-dashboard --skip-nx-cache=false
```

### 5.3. Chạy Cả Backend & Frontend
```powershell
# Chạy nhiều projects cùng lúc
nx run-many --target=serve --projects=api,admin-dashboard

# Hoặc chạy tất cả
nx run-many --target=serve --all
```

---

## 🔍 Bước 6: Kiểm Tra & Test

### 6.1. Verify Project Structure
```powershell
# List tất cả projects
nx show projects

# Xem dependency graph
nx graph

# Xem affected projects
nx affected:apps
```

### 6.2. Run Linting
```powershell
# Lint frontend
nx lint admin-dashboard

# Lint tất cả
nx run-many --target=lint --all
```

### 6.3. Check Build
```powershell
# Test build
nx build admin-dashboard

# Kiểm tra output
ls dist/apps/admin-dashboard
```

---

## 🐛 Xử Lý Lỗi Thường Gặp

### Lỗi 1: "Cannot find module '@nx/vite'"
```powershell
# Cài thiếu plugin
npm install -D @nx/vite @nx/react
```

### Lỗi 2: "Port already in use"
```powershell
# Thay đổi port trong vite.config.ts
# hoặc
nx serve admin-dashboard --port 3001
```

### Lỗi 3: "Module not found" - Import path issues
```typescript
// Sửa tsconfig.base.json - thêm path mapping
{
  "compilerOptions": {
    "paths": {
      "@admin/*": ["apps/admin-dashboard/src/*"],
      "@shared/*": ["libs/shared/*"]
    }
  }
}
```

### Lỗi 4: Environment Variables không load
```powershell
# Đảm bảo .env file đúng vị trí
# NX: apps/admin-dashboard/.env
# Vite prefix: VITE_
```

### Lỗi 5: "nx command not found"
```powershell
# Dùng npx
npx nx serve admin-dashboard

# Hoặc cài global
npm install -g nx
```

---

## 📝 Checklist Trước Khi Commit

- [ ] ✅ Đã xóa tất cả `node_modules/` folders
- [ ] ✅ Đã test `npm install` thành công
- [ ] ✅ Đã chạy `nx serve admin-dashboard` thành công
- [ ] ✅ Đã chạy `nx build admin-dashboard` thành công
- [ ] ✅ Không commit file `.env` (chỉ `.env.example`)
- [ ] ✅ File `.gitignore` đầy đủ
- [ ] ✅ Đã xóa thư mục `admin-dashboard/` cũ (nếu có)
- [ ] ✅ Code nằm trong `apps/admin-dashboard/`
- [ ] ✅ Tất cả imports đều work
- [ ] ✅ Không có conflict files còn sót lại (`<<<<<<`, `======`, `>>>>>>`)

---

## 🚀 Bước 7: Commit & Push

### 7.1. Review Changes
```powershell
# Xem tất cả thay đổi
git status

# Xem diff
git diff
```

### 7.2. Stage Files
```powershell
# Add tất cả (trừ những gì trong .gitignore)
git add .

# Kiểm tra lại
git status
```

### 7.3. Commit
```powershell
# Commit với message rõ ràng
git commit -m "feat: migrate frontend to NX monorepo structure

- Move admin-dashboard to apps/ directory
- Add NX configuration files
- Update build scripts for NX
- Resolve merge conflicts
- Update dependencies"
```

### 7.4. Push
```powershell
# Push lên remote
git push origin merge-nx-structure

# Tạo Pull Request để review
```

---

## 📚 Scripts Hữu Ích

### Thêm vào Root `package.json`:
```json
{
  "scripts": {
    "dev": "nx serve admin-dashboard",
    "dev:api": "nx serve api",
    "dev:all": "nx run-many --target=serve --projects=api,admin-dashboard",
    "build": "nx build admin-dashboard",
    "build:all": "nx run-many --target=build --all",
    "lint": "nx run-many --target=lint --all",
    "test": "nx run-many --target=test --all",
    "graph": "nx graph",
    "clean": "nx reset"
  }
}
```

---

## 🔗 Tài Liệu Tham Khảo

- [NX Documentation](https://nx.dev)
- [NX Vite Plugin](https://nx.dev/packages/vite)
- [NX React Plugin](https://nx.dev/packages/react)
- [Migrating to NX](https://nx.dev/recipes/adopting-nx)

---

## 💡 Tips & Best Practices

1. **Luôn commit nhỏ, thường xuyên** - Dễ rollback khi có lỗi
2. **Test sau mỗi bước** - Đừng merge tất cả rồi mới test
3. **Dùng NX cache** - Build nhanh hơn nhiều lần
4. **Tận dụng `nx affected`** - Chỉ test/build những gì thay đổi
5. **Document .env variables** - Tạo `.env.example` cho team
6. **Setup CI/CD sớm** - Tự động build/test mỗi PR

---

## 🆘 Cần Giúp Đỡ?

Nếu gặp vấn đề:
1. Kiểm tra logs: `nx serve admin-dashboard --verbose`
2. Reset NX cache: `nx reset`
3. Xóa và cài lại: `rm -rf node_modules package-lock.json && npm install`
4. Hỏi team hoặc tạo issue

---

**Good luck! 🎉**

*Last updated: November 28, 2025*
