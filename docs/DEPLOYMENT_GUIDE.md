# 📚 Hướng Dẫn Deploy Green Track - Tự động với GitLab CI/CD

Tài liệu này hướng dẫn setup ban đầu trên aaPanel và deploy tự động qua GitLab CI/CD với pattern releases/current.

## 📋 Mục lục

- [Tổng quan](#-tổng-quan)
- [Setup Ban đầu (aaPanel)](#-setup-ban-đầu-aapanel)
- [Cấu hình GitLab CI/CD](#-cấu-hình-gitlab-cicd)
- [Deploy Tự động](#-deploy-tự-động)
- [Rollback](#-rollback)
- [Monitoring](#-monitoring)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Tổng quan

### Kiến trúc Deploy

```
/www/wwwroot/
├── greentrack-api/
│   ├── releases/              # Lưu các bản release
│   │   ├── 20241212-143000/
│   │   ├── 20241212-150000/
│   │   └── 20241212-153000/
│   ├── current -> releases/20241212-153000/  # Symlink trỏ đến release mới nhất
│   └── shared/
│       └── .env              # File .env được share giữa các release
└── greentrack.yourdomain.com/  # Frontend files
    ├── index.html
    └── assets/
```

### Workflow

1. **Push code** → GitLab
2. **GitLab CI/CD** → Build & Deploy tự động
3. **Server** → Tạo release mới, switch symlink, restart PM2
4. **Rollback** → Chỉ cần switch symlink về release cũ

---

## 🚀 Setup Ban đầu (aaPanel)

### Bước 1: Cài đặt aaPanel

SSH vào server:

```bash
# Ubuntu/Debian
wget -O install.sh http://www.aapanel.com/script/install-ubuntu_6.0_en.sh && bash install.sh aapanel
```

Sau khi cài xong, ghi lại URL, username, password.

### Bước 2: Cài Software Stack

Vào aaPanel → **App Store**, cài:

- ✅ **Apache 2.4**
- ✅ **MySQL 8.0**
- ✅ **PM2 Manager** → Cài **Node.js 20.x**
- ✅ **phpMyAdmin** (optional)

### Bước 3: Tạo Website

1. Vào **Website** → **Add site**
2. Điền:
   - **Domain**: `greentrack.yourdomain.com`
   - **Root**: `/www/wwwroot/greentrack.yourdomain.com`
   - **Create database**: ✅ `greentrack_db`
   - **User**: `greentrack_user`
   - **Password**: [Tạo password mạnh]
   - **PHP**: Pure static
3. **Lưu lại thông tin database!**

### Bước 4: Cấu hình SSL

1. Website → `greentrack.yourdomain.com` → **SSL**
2. Chọn **Let's Encrypt**
3. Nhập email → **Apply**
4. Bật **Force HTTPS**

### Bước 5: Cấu hình Apache Reverse Proxy

Website → Settings → **Config**, thay bằng:

```apache
<VirtualHost *:80>
    ServerName greentrack.yourdomain.com
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}$1 [R=301,L]
</VirtualHost>

<VirtualHost *:443>
    ServerName greentrack.yourdomain.com
    DocumentRoot /www/wwwroot/greentrack.yourdomain.com
    
    SSLEngine on
    SSLCertificateFile /www/server/panel/vhost/cert/greentrack.yourdomain.com/fullchain.pem
    SSLCertificateKeyFile /www/server/panel/vhost/cert/greentrack.yourdomain.com/privkey.pem
    
    # API Proxy
    ProxyPreserveHost On
    ProxyPass /api http://localhost:3000/api
    ProxyPassReverse /api http://localhost:3000/api
    
    # WebSocket/SSE support
    RewriteEngine On
    RewriteCond %{HTTP:Upgrade} =websocket [NC]
    RewriteRule /api/(.*) ws://localhost:3000/api/$1 [P,L]
    
    # Static files
    <Directory /www/wwwroot/greentrack.yourdomain.com>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        # SPA routing
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteCond %{REQUEST_URI} !^/api
        RewriteRule . /index.html [L]
    </Directory>
    
    # Security Headers
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-XSS-Protection "1; mode=block"
    
    ErrorLog /www/wwwlogs/greentrack.yourdomain.com-error.log
    CustomLog /www/wwwlogs/greentrack.yourdomain.com-access.log combined
</VirtualHost>
```

**Save** → Restart Apache (App Store → Apache → Restart)

### Bước 6: Tạo cấu trúc thư mục cho API

SSH vào server:

```bash
# Tạo cấu trúc
mkdir -p /www/wwwroot/greentrack-api/{releases,shared}

# Tạo file .env trong shared
nano /www/wwwroot/greentrack-api/shared/.env
```

Paste nội dung `.env`:

```bash
NODE_ENV=production
PORT=3000

DATABASE_URL="mysql://greentrack_user:YOUR_PASSWORD@localhost:3306/greentrack_db"

JWT_SECRET="YOUR_GENERATED_SECRET_HERE"
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

CORS_ORIGIN=https://greentrack.yourdomain.com

# Google Drive/Docs (nếu dùng)
GOOGLE_DRIVE_FOLDER_ID=your-folder-id
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Key\n-----END PRIVATE KEY-----"

# Redis (nếu dùng)
REDIS_HOST=localhost
REDIS_PORT=6379

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=/www/wwwroot/greentrack-api/current/uploads

API_BASE_URL=https://greentrack.yourdomain.com
```

**Save** (Ctrl+O, Enter, Ctrl+X)

### Bước 7: Cấu hình SSH Key cho GitLab

```bash
# 1. Tạo SSH key (nếu chưa có)
ssh-keygen -t ed25519 -C "gitlab-deploy"
# Nhấn Enter 3 lần (không đặt passphrase)

# 2. Copy public key
cat ~/.ssh/id_ed25519.pub
# → Add vào Server authorized_keys nếu cần

# 3. Copy private key để add vào GitLab
cat ~/.ssh/id_ed25519
```

---

## ⚙️ Cấu hình GitLab CI/CD

### Bước 1: Add SSH Private Key vào GitLab

1. Vào GitLab → Project → **Settings** → **CI/CD**
2. **Variables** → **Add variable**
3. Thêm các biến sau:

| Key | Value | Protected | Masked |
|-----|-------|-----------|--------|
| `SSH_PRIVATE_KEY_DEV` | [Private key của dev server] | ✅ | ✅ |
| `DEV_SERVER_IP` | `123.45.67.89` | ✅ | - |
| `DEV_SERVER_USER` | `root` | ✅ | - |
| `SSH_PRIVATE_KEY_PROD` | [Private key của prod server] | ✅ | ✅ |
| `PROD_SERVER_IP` | `123.45.67.89` | ✅ | - |
| `PROD_SERVER_USER` | `root` | ✅ | - |

**Lưu ý**: 
- Private key phải giữ nguyên format (bao gồm `-----BEGIN` và `-----END`)
- Prod variables chỉ available cho branch `main`

### Bước 2: Cấu hình GitLab Runner

Nếu dùng shared runners → Bỏ qua

Nếu dùng self-hosted runner:

```bash
# Trên máy runner
gitlab-runner register
# URL: https://gitlab.com
# Token: [Lấy từ Settings → CI/CD → Runners]
# Tags: docker
# Executor: docker
# Image: node:20-alpine
```

---

## 🚀 Deploy Tự động

### Workflow

#### Development (branch `develop`)

1. **Push code**:
   ```bash
   git push origin develop
   ```

2. **GitLab CI tự động**:
   - ✅ Install dependencies
   - ✅ Build code
   - ✅ Deploy lên dev server
   - ✅ Tạo release folder: `releases/20241212-143000/`
   - ✅ Upload code vào release
   - ✅ Copy `.env` từ `shared/`
   - ✅ Install npm packages
   - ✅ Run Prisma migrate
   - ✅ Switch symlink: `current` → release mới
   - ✅ Restart PM2
   - ✅ Cleanup releases cũ (giữ 5 gần nhất)

3. **Check**:
   ```bash
   ssh root@dev-server
   pm2 list
   curl http://localhost:3000/api/v1/health
   ```

#### Production (branch `main`)

1. **Merge develop → main**:
   ```bash
   git checkout main
   git merge develop
   git push origin main
   ```

2. **Trigger manual deploy**:
   - Vào GitLab → **CI/CD** → **Pipelines**
   - Click pipeline của commit mới
   - Click **deploy:prod** → **Play** ▶️

3. **GitLab CI chạy** (giống dev nhưng trên prod server)

4. **Verify**:
   ```bash
   curl https://greentrack.yourdomain.com/api/v1/health
   ```

### Cấu trúc sau khi deploy

```
/www/wwwroot/greentrack-api/
├── releases/
│   ├── 20241212-140000/  # Old release
│   ├── 20241212-143000/  # Old release
│   └── 20241212-150000/  # Current release
│       ├── main.js
│       ├── package.json
│       ├── node_modules/
│       ├── prisma/
│       ├── .env          # Copied from shared
│       └── ...
├── current -> releases/20241212-150000/  # Symlink
└── shared/
    └── .env              # Source of truth
```

### PM2 Configuration

File `ecosystem.config.js` phải có:

```javascript
module.exports = {
  apps: [
    {
      name: 'greentrack-api-prod',
      script: '/www/wwwroot/greentrack-api/current/main.js',  // Trỏ vào current
      cwd: '/www/wwwroot/greentrack-api/current',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
};
```

**Lưu ý**: PM2 luôn trỏ vào `current/`, không trỏ trực tiếp vào release.

---

## ⏪ Rollback

### Rollback tự động (GitLab)

1. Vào **CI/CD** → **Pipelines**
2. Click **rollback:prod** → **Play** ▶️

GitLab sẽ:
- Tìm release trước đó
- Switch symlink về release cũ
- Restart PM2

### Rollback thủ công (SSH)

```bash
ssh root@server

# List releases
ls -lht /www/wwwroot/greentrack-api/releases/

# Switch về release trước
ln -nfs /www/wwwroot/greentrack-api/releases/20241212-140000 /www/wwwroot/greentrack-api/current

# Restart PM2
pm2 restart greentrack-api-prod

# Check
pm2 list
curl http://localhost:3000/api/v1/health
```

**Rollback mất < 5 giây!** 🚀

---

## 📊 Monitoring

### 1. PM2 Manager (aaPanel)

Vào **PM2 Manager**:
- Status: Online
- CPU, Memory usage
- Restart count
- View logs

### 2. SSH Monitoring

```bash
# PM2 status
pm2 status

# View logs real-time
pm2 logs greentrack-api-prod

# Monitor resources
pm2 monit

# App info
pm2 info greentrack-api-prod

# Check current release
ls -l /www/wwwroot/greentrack-api/current
```

### 3. Apache Logs

```bash
# Error logs
tail -f /www/wwwlogs/greentrack.yourdomain.com-error.log

# Access logs
tail -f /www/wwwlogs/greentrack.yourdomain.com-access.log
```

### 4. Application Health

```bash
# API health
curl https://greentrack.yourdomain.com/api/v1/health

# Check response time
curl -w "@-" -o /dev/null -s 'https://greentrack.yourdomain.com/api/v1/health' <<'EOF'
    time_namelookup:  %{time_namelookup}s\n
       time_connect:  %{time_connect}s\n
    time_appconnect:  %{time_appconnect}s\n
      time_redirect:  %{time_redirect}s\n
   time_pretransfer:  %{time_pretransfer}s\n
 time_starttransfer:  %{time_starttransfer}s\n
                    ----------\n
         time_total:  %{time_total}s\n
EOF
```

---

## 🔧 Troubleshooting

### ❌ Deploy failed: SSH connection refused

**Nguyên nhân**: SSH key không đúng hoặc server firewall block

**Giải pháp**:
```bash
# Test SSH từ local
ssh -i ~/.ssh/id_ed25519 root@server-ip

# Check firewall
sudo ufw status
sudo ufw allow 22/tcp

# Verify SSH key trong GitLab Variables
```

### ❌ Deploy failed: rsync command not found

**Nguyên nhân**: Server chưa cài rsync

**Giải pháp**:
```bash
# Ubuntu/Debian
apt-get update && apt-get install -y rsync

# CentOS
yum install -y rsync
```

### ❌ PM2 restart failed

**Nguyên nhân**: PM2 chưa có app hoặc ecosystem.config.js sai

**Giải pháp**:
```bash
# Check PM2 list
pm2 list

# Nếu chưa có app, start manually lần đầu
cd /www/wwwroot/greentrack-api/current
pm2 start ecosystem.config.js --only greentrack-api-prod
pm2 save

# Verify ecosystem.config.js path đúng
cat /www/wwwroot/greentrack-api/current/ecosystem.config.js
```

### ❌ Database migration failed

**Nguyên nhân**: Schema conflict hoặc .env sai

**Giải pháp**:
```bash
cd /www/wwwroot/greentrack-api/current

# Check .env
cat .env | grep DATABASE_URL

# Test connection
npx prisma db pull

# Force migrate
npx prisma migrate deploy --force

# Reset nếu cần (CAUTION: xóa data)
npx prisma migrate reset
```

### ❌ 502 Bad Gateway sau deploy

**Nguyên nhân**: PM2 app chưa start hoặc port conflict

**Giải pháp**:
```bash
# Check PM2
pm2 list
pm2 logs greentrack-api-prod --lines 50

# Check port
lsof -i :3000
netstat -tulpn | grep 3000

# Restart manually
pm2 restart greentrack-api-prod

# Check app listening
curl http://localhost:3000/api/v1/health
```

### ❌ Symlink không switch

**Nguyên nhân**: Lỗi permission hoặc ln command sai

**Giải pháp**:
```bash
# Check permissions
ls -la /www/wwwroot/greentrack-api/

# Manual switch
ln -nfs /www/wwwroot/greentrack-api/releases/20241212-150000 /www/wwwroot/greentrack-api/current

# Verify
readlink /www/wwwroot/greentrack-api/current
```

---

## 📝 Best Practices

### 1. Always backup trước khi deploy

```bash
# Backup database
mysqldump -u greentrack_user -p greentrack_db > backup-$(date +%Y%m%d).sql

# Hoặc dùng aaPanel → Database → Backup
```

### 2. Test trên dev trước

```bash
# Deploy lên dev
git push origin develop

# Test đầy đủ
# ✅ Login works
# ✅ API endpoints
# ✅ File upload
# ✅ Report generation

# Merge lên main khi OK
git checkout main
git merge develop
git push origin main
```

### 3. Monitor sau deploy

```bash
# Watch logs 5 phút đầu
pm2 logs greentrack-api-prod --lines 100

# Check error rate
tail -f /www/wwwlogs/greentrack.yourdomain.com-error.log

# Test key features
curl https://greentrack.yourdomain.com/api/v1/health
```

### 4. Cleanup releases định kỳ

GitLab CI tự động giữ 5 releases gần nhất, nhưng có thể cleanup thủ công:

```bash
# List releases
ls -lht /www/wwwroot/greentrack-api/releases/

# Xóa releases cũ hơn 30 ngày
find /www/wwwroot/greentrack-api/releases/ -type d -mtime +30 -exec rm -rf {} +
```

### 5. Update .env trong shared

Khi thay đổi .env:

```bash
# Edit shared .env
nano /www/wwwroot/greentrack-api/shared/.env

# Deploy mới để áp dụng
# (hoặc copy manual vào current và restart PM2)
cp /www/wwwroot/greentrack-api/shared/.env /www/wwwroot/greentrack-api/current/.env
pm2 restart greentrack-api-prod
```

---

## 🎯 Workflow Tổng hợp

### Development Flow

```mermaid
graph LR
    A[Code] --> B[Push develop]
    B --> C[GitLab CI Build]
    C --> D[Auto Deploy Dev]
    D --> E[Test]
    E --> F{OK?}
    F -->|Yes| G[Merge main]
    F -->|No| A
```

### Production Flow

```mermaid
graph LR
    A[Merge main] --> B[GitLab CI Build]
    B --> C[Manual Trigger]
    C --> D[Deploy Prod]
    D --> E{OK?}
    E -->|Yes| F[Done]
    E -->|No| G[Rollback]
    G --> F
```

---

## 📞 Support

- **GitLab CI/CD Docs**: https://docs.gitlab.com/ee/ci/
- **PM2 Docs**: https://pm2.keymetrics.io/docs/
- **aaPanel Docs**: https://www.aapanel.com/document.html

---

**🎉 Happy Deploying!**

## 📋 Mục lục

- [Chuẩn bị](#-chuẩn-bị)
- [Cài đặt aaPanel](#-cài-đặt-aapanel)
- [Cấu hình Website](#-cấu-hình-website)
- [Upload & Deploy](#-upload--deploy)
- [Cấu hình PM2](#-cấu-hình-pm2)
- [Update Code](#-update-code)
- [Monitoring](#-monitoring)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Chuẩn bị

### 1. Yêu cầu Server

- **RAM**: Tối thiểu 2GB (khuyến nghị 4GB)
- **CPU**: 2 cores
- **Disk**: 20GB SSD
- **OS**: Ubuntu 20.04 LTS / Ubuntu 22.04 LTS
- **IP Public**: Có IP tĩnh

### 2. Domain Name

- Đã trỏ A Record về IP server
- Ví dụ: `greentrack.yourdomain.com` → `123.45.67.89`

### 3. Build Code trên máy Local

```bash
# Clone project
git clone https://gitlab.com/yourcompany/green-track.git
cd green-track

# Install dependencies
npm install

# Build production
npm run build:prod
# Hoặc build thủ công:
npx nx run api:build --configuration=production
npx nx run admin-dashboard:build --configuration=production
```

Sau khi build xong, bạn sẽ có folder `dist/` với cấu trúc:
```
dist/
├── apps/
│   ├── api/           # Backend NestJS
│   └── admin-dashboard/  # Frontend React
├── package.json
├── package-lock.json
├── prisma/
├── prisma.config.ts
└── ecosystem.config.js
```

---

## 🚀 Cài đặt aaPanel

### Bước 1: Cài aaPanel lên Server

SSH vào server và chạy lệnh cài đặt:

```bash
# Ubuntu/Debian
wget -O install.sh http://www.aapanel.com/script/install-ubuntu_6.0_en.sh && bash install.sh aapanel
```

Sau khi cài xong, **lưu lại thông tin**:
```
aaPanel URL: http://123.45.67.89:7800/xxxxxxxx
Username: xxxxxxxx
Password: xxxxxxxx
```

### Bước 2: Truy cập aaPanel

1. Mở trình duyệt: `http://YOUR_SERVER_IP:7800/xxxxxxxx`
2. Đăng nhập bằng username/password từ bước trên
3. Chọn ngôn ngữ: **English** hoặc **中文**

### Bước 3: Cài đặt Software Stack

Vào **App Store** và cài các phần mềm sau:

#### ✅ Apache 2.4
- Click **Apache** → **Install**
- Chọn phiên bản: **2.4.x** (mới nhất)
- Click **Submit**

#### ✅ MySQL 8.0
- Click **MySQL** → **Install**
- Chọn phiên bản: **8.0.x**
- Click **Submit**

#### ✅ Node.js Version Manager (PM2)
- Tìm **PM2 Manager** → **Install**
- Sau khi cài xong, vào **PM2 Manager**:
  - Click **Version Manager**
  - Cài **Node.js 20.x** (LTS)

#### ✅ phpMyAdmin (Tùy chọn)
- Để quản lý database dễ hơn
- Click **phpMyAdmin** → **Install**

---

## 🌐 Cấu hình Website

### Bước 1: Tạo Website mới

1. Vào **Website** (sidebar bên trái)
2. Click **Add site**
3. Điền thông tin:
   - **Domain name**: `greentrack.yourdomain.com`
   - **Root directory**: `/www/wwwroot/greentrack.yourdomain.com`
   - **Create database**: ✅ Tick vào
   - **Database type**: MySQL
   - **Database name**: `greentrack_db`
   - **User**: `greentrack_user`
   - **Password**: [Tạo password mạnh]
   - **PHP Version**: Chọn **Pure static** (không cần PHP)
4. Click **Submit**

**Lưu ý**: Ghi lại thông tin database để dùng cho file `.env`

### Bước 2: Cấu hình SSL (HTTPS)

1. Vào **Website** → Chọn site `greentrack.yourdomain.com`
2. Click tab **SSL**
3. Chọn **Let's Encrypt**
4. Điền:
   - **Domain**: `greentrack.yourdomain.com`
   - **Email**: `your-email@domain.com`
5. Click **Apply**
6. Đợi 30-60s để cấp certificate
7. Sau khi thành công, bật **Force HTTPS**

### Bước 3: Cấu hình Apache Reverse Proxy

1. Vào **Website** → Site của bạn → Click **Settings**
2. Chọn tab **Config**
3. Thay thế toàn bộ nội dung bằng config sau:

```apache
<VirtualHost *:80>
    ServerName greentrack.yourdomain.com
    
    # Redirect HTTP to HTTPS
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}$1 [R=301,L]
</VirtualHost>

<VirtualHost *:443>
    ServerName greentrack.yourdomain.com
    DocumentRoot /www/wwwroot/greentrack.yourdomain.com
    
    # SSL Configuration (aaPanel tự động thêm)
    SSLEngine on
    SSLCertificateFile /www/server/panel/vhost/cert/greentrack.yourdomain.com/fullchain.pem
    SSLCertificateKeyFile /www/server/panel/vhost/cert/greentrack.yourdomain.com/privkey.pem
    
    # API Proxy - Forward /api/* to Node.js backend
    ProxyPreserveHost On
    ProxyPass /api http://localhost:3000/api
    ProxyPassReverse /api http://localhost:3000/api
    
    # WebSocket support (for SSE)
    RewriteEngine On
    RewriteCond %{HTTP:Upgrade} =websocket [NC]
    RewriteRule /api/(.*) ws://localhost:3000/api/$1 [P,L]
    
    # Static frontend files
    <Directory /www/wwwroot/greentrack.yourdomain.com>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        # SPA routing - redirect all to index.html
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteCond %{REQUEST_URI} !^/api
        RewriteRule . /index.html [L]
    </Directory>
    
    # Security Headers
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-XSS-Protection "1; mode=block"
    
    # Logs
    ErrorLog /www/wwwlogs/greentrack.yourdomain.com-error.log
    CustomLog /www/wwwlogs/greentrack.yourdomain.com-access.log combined
</VirtualHost>
```

4. Click **Save**
5. Restart Apache:
   - Vào **App Store** → **Apache** → **Restart**

---

## 📦 Upload & Deploy

### Bước 1: Tạo thư mục API

1. Vào **Files** (sidebar)
2. Navigate đến `/www/wwwroot/`
3. Tạo folder mới: `greentrack-api`
   - Click **Create Folder**
   - Name: `greentrack-api`

### Bước 2: Upload Backend (API)

#### Option 1: Upload qua aaPanel File Manager

1. Vào **Files** → `/www/wwwroot/greentrack-api/`
2. Click **Upload**
3. Upload các file/folder sau từ máy local:
   - `dist/apps/api/` → Upload toàn bộ vào `/www/wwwroot/greentrack-api/`
   - `dist/package.json` → `/www/wwwroot/greentrack-api/package.json`
   - `dist/package-lock.json` → `/www/wwwroot/greentrack-api/package-lock.json`
   - `dist/prisma/` → `/www/wwwroot/greentrack-api/prisma/`
   - `dist/prisma.config.ts` → `/www/wwwroot/greentrack-api/prisma.config.ts`
   - `dist/ecosystem.config.js` → `/www/wwwroot/greentrack-api/ecosystem.config.js`

**Lưu ý**: 
- Nếu file quá lớn (>100MB), dùng FileZilla hoặc WinSCP
- Sau khi upload, cấu trúc sẽ như sau:
```
/www/wwwroot/greentrack-api/
├── main.js
├── package.json
├── package-lock.json
├── prisma/
├── prisma.config.ts
├── ecosystem.config.js
└── ... (các file khác từ dist/apps/api/)
```

#### Option 2: Upload qua FTP/SFTP (Nếu file lớn)

1. Vào **FTP** → **Add FTP account**
2. Tạo FTP user với path `/www/wwwroot/`
3. Dùng **FileZilla** hoặc **WinSCP** để upload
   - Host: `sftp://YOUR_SERVER_IP`
   - Port: `22` (SFTP) hoặc `21` (FTP)
   - Username/Password: từ aaPanel FTP account

### Bước 3: Tạo file .env cho API

1. Vào **Files** → `/www/wwwroot/greentrack-api/`
2. Click **Create File** → Tên: `.env`
3. Paste nội dung sau (điều chỉnh theo thông tin thật):

```bash
# Application
NODE_ENV=production
PORT=3000

# Database (từ aaPanel Database)
DATABASE_URL="mysql://greentrack_user:YOUR_PASSWORD@localhost:3306/greentrack_db"

# JWT Secret (tạo mới bằng: openssl rand -base64 32)
JWT_SECRET="YOUR_GENERATED_SECRET_KEY_HERE"
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# CORS
CORS_ORIGIN=https://greentrack.yourdomain.com

# Google OAuth (nếu dùng)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Google Drive/Docs API
GOOGLE_DRIVE_FOLDER_ID=your-drive-folder-id
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----"

# Redis (nếu dùng BullMQ)
REDIS_HOST=localhost
REDIS_PORT=6379

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=/www/wwwroot/greentrack-api/uploads

# API Base URL
API_BASE_URL=https://greentrack.yourdomain.com
```

4. Click **Save**

### Bước 4: Upload Frontend

1. Vào **Files** → `/www/wwwroot/greentrack.yourdomain.com/`
2. **Xóa toàn bộ** file mặc định (index.html, 404.html,...)
3. Upload toàn bộ nội dung từ `dist/apps/admin-dashboard/`:
   - `index.html`
   - `assets/` folder
   - `vite.svg` và các file tĩnh khác

Sau khi upload, cấu trúc:
```
/www/wwwroot/greentrack.yourdomain.com/
├── index.html
├── assets/
│   ├── index-xxxxx.js
│   └── index-xxxxx.css
└── vite.svg
```

### Bước 5: Cài đặt Node modules cho API

1. Vào **Terminal** (sidebar → **Terminal**)
2. Chạy lệnh:

```bash
cd /www/wwwroot/greentrack-api
npm install --production
```

3. Đợi cài xong (2-5 phút)

### Bước 6: Chạy Prisma Migration

```bash
cd /www/wwwroot/greentrack-api
npx prisma generate
npx prisma migrate deploy
```

Nếu muốn seed dữ liệu mẫu:
```bash
npx prisma db seed
```

---

## ⚙️ Cấu hình PM2

### Bước 1: Thêm App vào PM2

1. Vào **PM2 Manager** (sidebar)
2. Click **Add Project**
3. Điền thông tin:
   - **Project Name**: `greentrack-api`
   - **Startup File**: `/www/wwwroot/greentrack-api/main.js`
   - **Run Path**: `/www/wwwroot/greentrack-api`
   - **Node Version**: `v20.x.x` (chọn version đã cài)
   - **Run Mode**: `cluster` (khuyến nghị)
   - **Instance**: `2` (hoặc `max` nếu muốn dùng hết CPU)
4. Click **Submit**

### Bước 2: Cấu hình nâng cao (Tùy chọn)

1. Click vào project `greentrack-api`
2. Click **Edit**
3. Thêm Environment Variables:
   - `NODE_ENV=production`
   - `PORT=3000`
4. Bật **Auto Restart**: Tự động restart khi crash
5. Click **Save**

### Bước 3: Start Application

1. Trong PM2 Manager, chọn `greentrack-api`
2. Click **Start**
3. Đợi 10-15s để app khởi động
4. Status sẽ chuyển thành **Online** (màu xanh)

---

## ✅ Kiểm tra Deploy

### 1. Check PM2 Status

Trong **PM2 Manager**:
- Status: **Online** ✅
- CPU: < 50%
- Memory: < 500MB (ban đầu)

### 2. Test API Backend

Mở trình duyệt hoặc dùng Postman:

```
https://greentrack.yourdomain.com/api/v1/health
```

Kết quả mong đợi:
```json
{
  "status": "ok",
  "timestamp": "2024-12-12T10:30:00.000Z"
}
```

### 3. Test Frontend

Truy cập:
```
https://greentrack.yourdomain.com
```

Trang login sẽ hiển thị ✅

### 4. Test Login

Dùng tài khoản từ seed data:
- **Email**: `admin@greentrack.com`
- **Password**: `Password123!`

---

## 🔄 Update Code

Khi có code mới, làm theo các bước sau:

### 1. Build code mới trên Local

```bash
git pull origin main
npm install
npm run build:prod
```

### 2. Backup code cũ trên Server

1. Vào **Files**
2. Vào `/www/wwwroot/greentrack-api/`
3. Click **Compress** → Tạo file `backup-20241212.zip`
4. Download về máy (để rollback nếu cần)

### 3. Stop PM2

1. Vào **PM2 Manager**
2. Chọn `greentrack-api`
3. Click **Stop**

### 4. Upload code mới

- Upload đè lên file cũ (giống bước deploy lần đầu)
- **Không xóa** `node_modules/` và `.env`

### 5. Update dependencies (nếu có thay đổi package.json)

Vào **Terminal**:
```bash
cd /www/wwwroot/greentrack-api
npm install --production
```

### 6. Run Migration (nếu có thay đổi schema)

```bash
cd /www/wwwroot/greentrack-api
npx prisma migrate deploy
```

### 7. Restart PM2

1. Vào **PM2 Manager**
2. Click **Restart**

### 8. Verify

- Check PM2 status: **Online**
- Test API: `/api/v1/health`
- Test frontend: Load trang chính

---

## 📊 Monitoring

### 1. PM2 Dashboard

Vào **PM2 Manager** để xem:
- **CPU usage**: Real-time CPU của app
- **Memory**: RAM đang dùng
- **Restarts**: Số lần restart (nên = 0)
- **Uptime**: Thời gian chạy liên tục

### 2. Logs

#### View logs trong aaPanel:

1. **PM2 Logs**:
   - PM2 Manager → Chọn app → **Log**
   - Chọn **Output Log** (console.log)
   - Chọn **Error Log** (console.error)

2. **Apache Logs**:
   - Vào **Files** → `/www/wwwlogs/`
   - Mở `greentrack.yourdomain.com-error.log`
   - Mở `greentrack.yourdomain.com-access.log`

#### Download logs về máy:

1. Files → `/www/wwwlogs/`
2. Chọn log file → **Download**

### 3. Database Monitoring

1. Vào **Database**
2. Chọn `greentrack_db` → **Management**
3. phpMyAdmin sẽ mở → Xem tables, rows, size

### 4. Resource Monitoring

Vào **Dashboard** (sidebar) để xem:
- CPU usage (%)
- Memory usage (%)
- Disk usage (GB)
- Network traffic

**Cảnh báo**: 
- CPU > 80% → Cần scale up
- Memory > 90% → Cần thêm RAM hoặc optimize code
- Disk > 85% → Cần dọn dẹp logs/uploads

---

## 🔧 Troubleshooting

### ❌ Vấn đề: API không start (PM2 status: Error)

**Giải pháp**:

1. Check logs:
   - PM2 Manager → App → **Error Log**

2. Common issues:
   
   **a) Port đã được dùng**:
   ```
   Error: listen EADDRINUSE: address already in use :::3000
   ```
   Vào Terminal:
   ```bash
   lsof -i :3000
   kill -9 <PID>
   ```
   Hoặc đổi PORT trong `.env` sang `3001`

   **b) Database connection failed**:
   ```
   Error: Can't reach database server at `localhost`:`3306`
   ```
   - Check `.env` DATABASE_URL đúng không
   - Check MySQL đang chạy: **App Store** → **MySQL** → **Restart**

   **c) Missing dependencies**:
   ```
   Error: Cannot find module 'xxx'
   ```
   Vào Terminal:
   ```bash
   cd /www/wwwroot/greentrack-api
   npm install --production
   ```

### ❌ Vấn đề: Frontend không load (blank page)

**Giải pháp**:

1. Check file có upload đúng không:
   - Vào `/www/wwwroot/greentrack.yourdomain.com/`
   - Phải có `index.html` và `assets/` folder

2. Check Apache config:
   - Website → Settings → **Config**
   - Xem có đúng `DocumentRoot` không

3. Check browser console (F12):
   - Nếu có lỗi 404 → File thiếu
   - Nếu có CORS error → Check CORS_ORIGIN trong `.env`

### ❌ Vấn đề: SSL certificate error

**Giải pháp**:

1. Renew certificate:
   - Website → SSL → **Let's Encrypt**
   - Click **Renew**

2. Check domain DNS:
   - Vào terminal:
   ```bash
   nslookup greentrack.yourdomain.com
   ```
   - Phải trả về đúng IP server

### ❌ Vấn đề: API trả về 502 Bad Gateway

**Giải pháp**:

1. Check PM2 app có đang chạy không:
   - PM2 Manager → Status phải là **Online**

2. Check Apache proxy:
   - Vào terminal:
   ```bash
   curl http://localhost:3000/api/v1/health
   ```
   - Nếu OK → Lỗi ở Apache config
   - Nếu lỗi → Lỗi ở Node.js app

3. Restart Apache:
   - App Store → Apache → **Restart**

### ❌ Vấn đề: Upload ảnh lỗi

**Giải pháp**:

1. Tạo folder uploads:
   ```bash
   mkdir -p /www/wwwroot/greentrack-api/uploads
   chmod 755 /www/wwwroot/greentrack-api/uploads
   ```

2. Check `.env` UPLOAD_DIR path

### ❌ Vấn đề: Memory leak (RAM tăng dần)

**Giải pháp**:

1. Restart PM2 app:
   - PM2 Manager → **Restart**

2. Enable auto-restart khi RAM cao:
   - PM2 Manager → App → **Edit**
   - Max Memory Restart: `500M`

---

## 🎓 Best Practices

### 1. Backup thường xuyên

- **Code**: Backup trước mỗi lần update
- **Database**: 
  - Database → `greentrack_db` → **Backup**
  - Schedule: Mỗi ngày 2AM
  - Retention: 7 ngày

### 2. Monitor logs

- Mỗi tuần check error logs 1 lần
- Xóa logs cũ > 30 ngày để giải phóng disk:
  ```bash
  cd /www/wwwlogs
  find . -name "*.log" -mtime +30 -delete
  ```

### 3. Update security

- Update aaPanel: **Dashboard** → Check for updates
- Update Node.js: PM2 Manager → Version Manager
- Update npm packages: `npm audit fix`

### 4. Performance tuning

- Enable Gzip: Website → Settings → **Performance** → Enable Gzip
- Enable caching: Thêm vào Apache config:
  ```apache
  <IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
  </IfModule>
  ```

---

## 📞 Support

Nếu gặp vấn đề không giải quyết được:

1. Check documentation: https://www.aapanel.com/document.html
2. aaPanel Forum: https://www.aapanel.com/forum.html
3. PM2 Docs: https://pm2.keymetrics.io/docs/

---

**🎉 Chúc bạn deploy thành công!**

---

## 🎛 Cấu hình aaPanel

### 1. Tạo Website

1. Vào **Website** → **Add site**
2. Điền thông tin:
   - **Domain**: `yourdomain.com`
   - **Root Directory**: `/www/wwwroot/yourdomain.com`
   - **Database**: Chọn MySQL (hoặc tạo sau)
   - **PHP Version**: None (không cần)
3. Click **Submit**

### 2. Tạo Database

1. Vào **Database** → **Add database**
2. Điền:
   - **Database name**: `greentrack`
   - **Username**: `greentrack_user`
   - **Password**: Generate strong password
3. Lưu thông tin này vào file `.env.prod`

### 3. Cấu hình SSL (Let's Encrypt)

1. Vào **Website** → chọn domain của bạn
2. Click **SSL**
3. Chọn **Let's Encrypt**
4. Nhập email và click **Apply**
5. Enable **Force HTTPS**

### 4. Cấu hình Apache Reverse Proxy

1. Vào **Website** → Domain của bạn → **Config**
2. Thay thế nội dung bằng config từ file `apache-config.conf`
3. **Quan trọng**: Cập nhật các giá trị:
   - `ServerName yourdomain.com` → domain thật của bạn
   - `DocumentRoot /www/wwwroot/yourdomain.com` → path thật
   - Port `3000` nếu bạn thay đổi

4. Enable Apache modules cần thiết:

```bash
a2enmod proxy proxy_http proxy_wstunnel rewrite headers ssl
systemctl restart apache2
```

---

## 🚀 Deploy Lần Đầu

### Bước 1: Chuẩn bị trên máy local

```bash
# 1. Build applications
npm run build:api
npm run build:admin

# 2. Tạo file .env.prod
cp .env.example .env.prod

# Chỉnh sửa .env.prod với thông tin production:
# - DATABASE_URL với thông tin DB từ aaPanel
# - JWT_SECRET mới (dùng: openssl rand -base64 32)
# - CORS_ORIGIN với domain production
# - NODE_ENV=production
```

### Bước 2: Upload lên server

#### Option 1: Sử dụng script deploy (Linux/Mac)

```bash
# Set environment variables
export PROD_SERVER_USER=root
export PROD_SERVER_IP=your-server-ip
export PROD_DEPLOY_PATH=/www/api/greentrack
export PROD_WEB_PATH=/www/wwwroot/yourdomain.com

# Deploy
chmod +x deploy.sh
./deploy.sh prod all
```

#### Option 2: Manual Upload (Windows hoặc manual)

```powershell
# 1. Upload API
scp -r dist/apps/api root@server-ip:/www/api/greentrack/api
scp package.json root@server-ip:/www/api/greentrack/
scp prisma.config.ts root@server-ip:/www/api/greentrack/
scp -r prisma root@server-ip:/www/api/greentrack/
scp .env.prod root@server-ip:/www/api/greentrack/.env

# 2. Upload Frontend
scp -r dist/apps/admin-dashboard/* root@server-ip:/www/wwwroot/yourdomain.com/
```

### Bước 3: Setup trên server

SSH vào server:

```bash
ssh root@your-server-ip

# Navigate to API directory
cd /www/api/greentrack

# Install dependencies
npm install --production

# Setup Prisma
npx prisma generate
npx prisma migrate deploy

# (Optional) Seed data for first time
npx prisma db seed

# Start with PM2
pm2 start ecosystem.config.js --only greentrack-api-prod
pm2 save
```

### Bước 4: Verify

1. Check PM2 status:
```bash
pm2 status
pm2 logs greentrack-api-prod
```

2. Test API:
```bash
curl https://yourdomain.com/api/v1/auth/login
```

3. Visit frontend:
```
https://yourdomain.com
```

---

## 🔄 Update Code

### Quick Update Script

```bash
# On local machine
npm run build:affected

# Deploy
./deploy.sh prod all
```

### Manual Update

```bash
# 1. Build locally
npm run build:api

# 2. Upload
scp -r dist/apps/api/* root@server:/www/api/greentrack/api/

# 3. On server
ssh root@server
cd /www/api/greentrack
npm install --production  # if package.json changed
npx prisma migrate deploy  # if schema changed
pm2 restart greentrack-api-prod
```

---

## ⏪ Rollback

PM2 có thể rollback nhanh:

```bash
# On server
cd /www/api/greentrack

# Restore from backup
cp -r backup/api-20241121-143000/* api/

# Restart
pm2 restart greentrack-api-prod
```

Hoặc dùng GitLab CI/CD rollback:
- Revert commit
- Push lên branch main
- Trigger deploy pipeline

---

## 📊 Monitoring

### PM2 Monitoring

```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs greentrack-api-prod

# View logs với filter
pm2 logs greentrack-api-prod --lines 100

# View errors only
pm2 logs greentrack-api-prod --err
```

### Server Resources

```bash
# Check CPU & RAM
htop

# Check disk space
df -h

# Check database connections
mysql -u root -p
> SHOW PROCESSLIST;
```

### Application Health

```bash
# API health check
curl https://yourdomain.com/api/v1/health

# Database connection test
curl https://yourdomain.com/api/v1/auth/login
```

---

## 🔧 Troubleshooting

### API không start

```bash
# Check logs
pm2 logs greentrack-api-prod --lines 50

# Common issues:
# 1. Port already in use
lsof -i :3000
kill -9 <PID>

# 2. Database connection failed
# → Check .env DATABASE_URL
# → Verify MySQL is running

# 3. Permission issues
chown -R www-data:www-data /www/api/greentrack
chmod -R 755 /www/api/greentrack
```

### Frontend không load

```bash
# 1. Check Apache config
apachectl configtest

# 2. Check file permissions
ls -la /www/wwwroot/yourdomain.com/

# 3. Check Apache logs
tail -f /www/wwwlogs/yourdomain.com-error.log
```

### Database migration fails

```bash
# Reset migrations (CAUTION: deletes data)
npx prisma migrate reset

# Or force deploy
npx prisma migrate deploy --force
```

### SSL Certificate issues

```bash
# Renew certificate
certbot renew

# Check expiry
certbot certificates
```

### Memory issues

```bash
# Check memory
free -h

# Restart PM2 apps
pm2 restart all

# If needed, increase swap
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
```

---

## 📝 Best Practices

1. **Always backup before deploy**
   ```bash
   pm2 save
   cp -r /www/api/greentrack /www/api/greentrack-backup-$(date +%Y%m%d)
   ```

2. **Test in staging first**
   - Deploy to dev environment
   - Run smoke tests
   - Then deploy to production

3. **Monitor after deploy**
   - Watch logs for 5-10 minutes
   - Check error rates
   - Verify key features

4. **Keep backups**
   - Automated daily DB backups
   - Keep last 7 days of code backups
   - Store backups offsite

5. **Document changes**
   - Update CHANGELOG.md
   - Tag releases in Git
   - Note any manual steps required

---

## 🆘 Emergency Contacts

- **Server Admin**: [contact]
- **Database Admin**: [contact]
- **On-call Developer**: [contact]

---

## 📚 Additional Resources

- [aaPanel Documentation](https://www.aapanel.com/document.html)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Prisma Migrate](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [NestJS Production](https://docs.nestjs.com/faq/serverless)
