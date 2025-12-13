# 📚 Hướng Dẫn Deploy Green Track - aaPanel Git với Webhook

Tài liệu này hướng dẫn deploy tự động qua aaPanel Git Deployment và Webhook, không cần GitLab CI/CD.

## 📋 Mục lục

- [Tổng quan](#-tổng-quan)
- [Setup Ban đầu](#-setup-ban-đầu)
- [Cấu hình Git Repository](#-cấu-hình-git-repository)
- [Cấu hình Webhook](#-cấu-hình-webhook)
- [Script Deploy Tự động](#-script-deploy-tự-động)
- [Testing](#-testing)
- [Monitoring](#-monitoring)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Tổng quan

### Kiến trúc Deploy

```
Git Push → GitLab Webhook → aaPanel Server
                               ↓
                          Git Pull
                               ↓
                        Build & Deploy Script
                               ↓
                          Restart PM2
```

### Workflow

1. **Developer push code** → GitLab Repository
2. **GitLab Webhook** → Gọi endpoint trên server
3. **Server nhận webhook** → Chạy script deploy
4. **Script tự động**:
   - Git pull code mới
   - Build code (npm run build)
   - Run Prisma migration
   - Restart PM2

---

## 🚀 Setup Ban đầu

### Bước 1: Cài đặt aaPanel và Stack

Nếu chưa có aaPanel, xem [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) phần cài đặt.

**Software cần có**:
- ✅ Node.js 20.x (qua PM2 Manager)
- ✅ Apache 2.4
- ✅ MySQL 8.0
- ✅ PM2 Manager

### Bước 2: Tạo Website

1. Vào **Website** → **Add site**
2. Điền:
   - **Domain**: `taisanso.id.vn`
   - **Document root**: `/www/wwwroot/taisanso.id.vn`
   - **Database**: Tạo mới hoặc chọn có sẵn
   - **PHP**: Pure static
3. Submit

### Bước 3: Cấu hình SSL

1. Website → `taisanso.id.vn` → **SSL**
2. Chọn **Let's Encrypt**
3. Apply và bật **Force HTTPS**

### Bước 4: Cấu hình Apache Reverse Proxy

Website → Settings → **Config**:

```apache
<VirtualHost *:80>
    ServerName taisanso.id.vn
    ServerAlias www.taisanso.id.vn
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}$1 [R=301,L]
</VirtualHost>

<VirtualHost *:443>
    ServerName taisanso.id.vn
    ServerAlias www.taisanso.id.vn
    DocumentRoot /www/wwwroot/taisanso.id.vn
    
    SSLEngine on
    SSLCertificateFile /www/server/panel/vhost/cert/taisanso.id.vn/fullchain.pem
    SSLCertificateKeyFile /www/server/panel/vhost/cert/taisanso.id.vn/privkey.pem
    
    # Frontend - Serve static files
    <Directory /www/wwwroot/taisanso.id.vn>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        # SPA Fallback
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteCond %{REQUEST_URI} !^/api/
        RewriteRule . /index.html [L]
    </Directory>
    
    # API - Reverse Proxy to Node.js
    ProxyPreserveHost On
    ProxyPass /api http://localhost:3000/api
    ProxyPassReverse /api http://localhost:3000/api
    
    # Webhook endpoint for auto-deploy
    ProxyPass /webhook http://localhost:9000/webhook
    ProxyPassReverse /webhook http://localhost:9000/webhook
    
    # Logs
    ErrorLog /www/wwwlogs/taisanso.id.vn-error.log
    CustomLog /www/wwwlogs/taisanso.id.vn-access.log combined
</VirtualHost>
```

**Save** → Restart Apache

---

## 🔐 Cấu hình Git Repository

### Bước 1: Generate SSH Key trên Server

SSH vào server:

```bash
# Tạo SSH key
ssh-keygen -t ed25519 -C "aapanel-deploy-taisanso"
# Nhấn Enter 3 lần (không đặt passphrase)

# Copy public key
cat ~/.ssh/id_ed25519.pub
```

### Bước 2: Add Deploy Key vào GitLab

1. Copy nội dung public key từ bước trên
2. Vào GitLab → Project → **Settings** → **Repository**
3. **Deploy Keys** → **Add new key**
4. Điền:
   - **Title**: `aaPanel Server - taisanso.id.vn`
   - **Key**: Paste public key
   - **Write access**: ✅ Bật (để có thể push nếu cần)
5. Click **Add key**

### Bước 3: Clone Repository lần đầu

SSH vào server:

```bash
# Tạo thư mục source code
mkdir -p /www/wwwroot/greentrack
cd /www/wwwroot/greentrack

# Clone repository
git clone git@gitlab.com:luongtranhieu0504/green-track.git .

# ⚠️ QUAN TRỌNG: Kiểm tra files quan trọng có đầy đủ không
tail -5 package.json  # Phải có dấu "}" cuối
cat package.json | jq .  # Kiểm tra JSON syntax

# Nếu bị lỗi JSON, clone lại
cd /www/wwwroot && rm -rf greentrack
git clone git@gitlab.com:luongtranhieu0504/green-track.git greentrack

# Kiểm tra
ls -la
git status
```

### Bước 4: Cài đặt Dependencies

```bash
cd /www/wwwroot/greentrack

# Install dependencies
npm install

# ⚠️ QUAN TRỌNG: Kiểm tra .nx folder được sinh ra
ls -la .nx/
# Nếu không có thì npm install chưa xong, chạy lại

# Build lần đầu
./node_modules/.bin/nx run-many -t build --projects=api,admin-dashboard --configuration=production
```

**Lưu ý**: Folder `.nx` được NX tự động sinh ra sau `npm install`. Nếu build trước khi `npm install` xong sẽ bị lỗi `.nx/nxw.js not found`

### Bước 5: Tạo file .env

```bash
nano /www/wwwroot/greentrack/.env
```

Paste nội dung:

```bash
# Application
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL="mysql://greentrack_user:YOUR_PASSWORD@localhost:3306/greentrack_db"

# JWT Secret
JWT_SECRET="YOUR_GENERATED_SECRET_KEY_HERE"
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# CORS
CORS_ORIGIN=https://taisanso.id.vn

# Google Service Account
GOOGLE_DRIVE_FOLDER_ID=your-drive-folder-id
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Key\n-----END PRIVATE KEY-----"

# Redis (optional)
REDIS_HOST=localhost
REDIS_PORT=6379

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=/www/wwwroot/greentrack/uploads

# API Base URL
API_BASE_URL=https://taisanso.id.vn
```

**Save** (Ctrl+O, Enter, Ctrl+X)

### Bước 6: Setup Prisma

```bash
cd /www/wwwroot/greentrack

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed data (nếu cần)
npx prisma db seed
```

### Bước 7: Copy Frontend files

```bash
# Copy frontend đã build sang thư mục web
cp -r /www/wwwroot/greentrack/dist/apps/admin-dashboard/* /www/wwwroot/taisanso.id.vn/

# Kiểm tra
ls -la /www/wwwroot/taisanso.id.vn/
```

---

## 🔧 Script Deploy Tự động

### Bước 1: Tạo Deploy Script

```bash
nano /www/wwwroot/greentrack/deploy.sh
```

Paste nội dung:

```bash
#!/bin/bash

# ============================================
# Auto Deploy Script for Green Track
# ============================================

set -e  # Exit on error

# Configuration
PROJECT_DIR="/www/wwwroot/greentrack"
WEB_DIR="/www/wwwroot/taisanso.id.vn"
LOG_FILE="/www/wwwroot/greentrack/deploy.log"
BRANCH="main"  # Hoặc "develop" tùy môi trường

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[$(date '+%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[$(date '+%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1" | tee -a "$LOG_FILE"
}

# ============================================
# Main Deploy Process
# ============================================

log "🚀 Starting deployment..."

# 1. Navigate to project directory
cd "$PROJECT_DIR" || { error "Failed to navigate to project directory"; exit 1; }

# 2. Stash any local changes
log "📦 Stashing local changes..."
git stash

# 3. Pull latest code
log "⬇️  Pulling latest code from $BRANCH..."
git checkout "$BRANCH"
git pull origin "$BRANCH" || { error "Git pull failed"; exit 1; }

# 4. Install/Update dependencies
log "📦 Installing dependencies..."
npm install --production=false || { error "npm install failed"; exit 1; }

# 4.1 Verify .nx folder was created
if [ ! -d ".nx" ]; then
  error ".nx folder not created after npm install"
  exit 1
fi

# 5. Build project
log "🔨 Building project..."
./node_modules/.bin/nx run-many -t build --projects=api,admin-dashboard --configuration=production || { error "Build failed"; exit 1; }

# 6. Run Prisma migrations
log "🗄️  Running Prisma migrations..."
npx prisma generate
npx prisma migrate deploy || { error "Prisma migration failed"; exit 1; }

# 7. Deploy Frontend
log "🌐 Deploying frontend..."
rm -rf "$WEB_DIR"/*
cp -r "$PROJECT_DIR/dist/apps/admin-dashboard/"* "$WEB_DIR/" || { error "Frontend deployment failed"; exit 1; }

# 8. Restart PM2
log "🔄 Restarting PM2..."
pm2 restart greentrack-api-prod || pm2 start "$PROJECT_DIR/dist/apps/api/main.js" --name greentrack-api-prod

# 9. Wait for app to start
log "⏳ Waiting for application to start..."
sleep 5

# 10. Health check
log "🏥 Running health check..."
HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/v1/health)

if [ "$HEALTH_CHECK" = "200" ]; then
    log "✅ Health check passed!"
else
    error "Health check failed with status code: $HEALTH_CHECK"
    warning "Rolling back..."
    pm2 restart greentrack-api-prod
    exit 1
fi

# 11. Cleanup
log "🧹 Cleaning up..."
npm prune --production

log "✅ Deployment completed successfully!"
log "================================================"

# Send notification (optional - uncomment if needed)
# curl -X POST https://your-slack-webhook-url \
#   -H 'Content-Type: application/json' \
#   -d '{"text":"✅ Green Track deployed successfully to taisanso.id.vn"}'
```

**Save** và cấp quyền thực thi:

```bash
chmod +x /www/wwwroot/greentrack/deploy.sh
```

### Bước 2: Test Deploy Script

```bash
cd /www/wwwroot/greentrack
./deploy.sh
```

Kiểm tra log:

```bash
tail -f /www/wwwroot/greentrack/deploy.log
```

---

## 🪝 Cấu hình Webhook

### Bước 1: Tạo Webhook Server

Tạo file webhook server:

```bash
nano /www/wwwroot/greentrack/webhook-server.js
```

Paste nội dung:

```javascript
const http = require('http');
const crypto = require('crypto');
const { exec } = require('child_process');

// Configuration
const PORT = 9000;
const WEBHOOK_SECRET = 'YOUR_WEBHOOK_SECRET_TOKEN'; // Đổi thành secret của bạn
const DEPLOY_SCRIPT = '/www/wwwroot/greentrack/deploy.sh';
const ALLOWED_BRANCHES = ['main', 'develop']; // Branches được phép deploy

// Verify GitLab signature
function verifySignature(payload, signature) {
  if (!signature) return false;
  
  const computedSignature = crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');
  
  return signature === computedSignature;
}

// Execute deploy script
function executeDeploy(branch) {
  console.log(`[${new Date().toISOString()}] 🚀 Starting deployment for branch: ${branch}`);
  
  exec(`cd /www/wwwroot/greentrack && ./deploy.sh`, (error, stdout, stderr) => {
    if (error) {
      console.error(`[${new Date().toISOString()}] ❌ Deployment error:`, error);
      return;
    }
    
    if (stderr) {
      console.error(`[${new Date().toISOString()}] ⚠️  Deployment stderr:`, stderr);
    }
    
    console.log(`[${new Date().toISOString()}] ✅ Deployment completed:`);
    console.log(stdout);
  });
}

// Create HTTP server
const server = http.createServer((req, res) => {
  // Health check endpoint
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }
  
  // Webhook endpoint
  if (req.url === '/webhook' && req.method === 'POST') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        // Verify signature (GitLab uses X-Gitlab-Token header)
        const gitlabToken = req.headers['x-gitlab-token'];
        
        if (gitlabToken !== WEBHOOK_SECRET) {
          console.log(`[${new Date().toISOString()}] ❌ Invalid webhook token`);
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid token' }));
          return;
        }
        
        // Parse payload
        const payload = JSON.parse(body);
        
        // Check if it's a push event
        if (payload.object_kind !== 'push') {
          console.log(`[${new Date().toISOString()}] ℹ️  Ignoring non-push event: ${payload.object_kind}`);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Event ignored' }));
          return;
        }
        
        // Extract branch name
        const branch = payload.ref.replace('refs/heads/', '');
        
        // Check if branch is allowed
        if (!ALLOWED_BRANCHES.includes(branch)) {
          console.log(`[${new Date().toISOString()}] ℹ️  Ignoring push to branch: ${branch}`);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: `Branch ${branch} not configured for auto-deploy` }));
          return;
        }
        
        console.log(`[${new Date().toISOString()}] 📦 Received push to ${branch} by ${payload.user_name}`);
        console.log(`[${new Date().toISOString()}] 💬 Commit: ${payload.commits[0]?.message || 'No message'}`);
        
        // Trigger deployment
        executeDeploy(branch);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          message: 'Deployment triggered', 
          branch,
          commit: payload.after.substring(0, 8)
        }));
        
      } catch (error) {
        console.error(`[${new Date().toISOString()}] ❌ Error processing webhook:`, error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal server error' }));
      }
    });
    
    return;
  }
  
  // 404 for other routes
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] 🎉 Webhook server listening on port ${PORT}`);
  console.log(`[${new Date().toISOString()}] 📡 Webhook URL: http://localhost:${PORT}/webhook`);
  console.log(`[${new Date().toISOString()}] 🏥 Health check: http://localhost:${PORT}/health`);
});
```

**Save** và đổi secret:

```bash
# Generate secret token
openssl rand -hex 32

# Thay thế YOUR_WEBHOOK_SECRET_TOKEN trong file webhook-server.js
```

### Bước 2: Tạo PM2 Ecosystem cho Webhook Server

```bash
nano /www/wwwroot/greentrack/ecosystem-webhook.config.js
```

Paste:

```javascript
module.exports = {
  apps: [
    {
      name: 'webhook-server',
      script: '/www/wwwroot/greentrack/webhook-server.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '200M',
      env: {
        NODE_ENV: 'production',
        PORT: 9000
      },
      error_file: '/www/wwwroot/greentrack/logs/webhook-error.log',
      out_file: '/www/wwwroot/greentrack/logs/webhook-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
```

### Bước 3: Start Webhook Server

```bash
# Tạo thư mục logs
mkdir -p /www/wwwroot/greentrack/logs

# Start webhook server
pm2 start /www/wwwroot/greentrack/ecosystem-webhook.config.js

# Save PM2 config
pm2 save

# Enable PM2 startup
pm2 startup
```

### Bước 4: Cấu hình Webhook trên GitLab

1. Vào GitLab → Project → **Settings** → **Webhooks**
2. Click **Add new webhook**
3. Điền:
   - **URL**: `https://taisanso.id.vn/webhook`
   - **Secret token**: [Token từ webhook-server.js]
   - **Trigger**: ✅ Push events
   - **SSL verification**: ✅ Enable (nếu có SSL)
   - **Branch**: `main` (hoặc để trống cho tất cả)
4. Click **Add webhook**

### Bước 5: Test Webhook

Click **Test** → **Push events** trên webhook vừa tạo

Kiểm tra logs:

```bash
# Webhook server logs
pm2 logs webhook-server

# Deploy logs
tail -f /www/wwwroot/greentrack/deploy.log
```

---

## 🚀 Setup PM2 cho API

### Tạo PM2 Ecosystem Config

```bash
nano /www/wwwroot/greentrack/ecosystem.config.js
```

Paste:

```javascript
module.exports = {
  apps: [
    {
      name: 'greentrack-api-prod',
      script: '/www/wwwroot/greentrack/dist/apps/api/main.js',
      instances: 2,
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: '/www/wwwroot/greentrack/logs/api-error.log',
      out_file: '/www/wwwroot/greentrack/logs/api-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
```

Start API:

```bash
pm2 start /www/wwwroot/greentrack/ecosystem.config.js
pm2 save
```

---

## ✅ Testing

### 1. Test Manual Deploy

```bash
cd /www/wwwroot/greentrack
./deploy.sh
```

Kiểm tra:
- ✅ Git pull thành công
- ✅ Build thành công
- ✅ PM2 restart thành công
- ✅ Health check pass

### 2. Test Webhook

```bash
# Push code lên GitLab
git add .
git commit -m "Test webhook deployment"
git push origin main
```

Trong vòng 5-10 giây:
- ✅ Webhook nhận được request
- ✅ Deploy script chạy tự động
- ✅ Website cập nhật code mới

### 3. Test API & Frontend

```bash
# Test API
curl https://taisanso.id.vn/api/v1/health

# Test frontend
curl -I https://taisanso.id.vn
```

---

## 📊 Monitoring

### 1. PM2 Status

```bash
# List all processes
pm2 list

# Logs
pm2 logs greentrack-api-prod
pm2 logs webhook-server

# Monitor
pm2 monit

# Process info
pm2 info greentrack-api-prod
```

### 2. Deployment Logs

```bash
# Deploy logs
tail -f /www/wwwroot/greentrack/deploy.log

# Webhook logs
tail -f /www/wwwroot/greentrack/logs/webhook-out.log

# API logs
tail -f /www/wwwroot/greentrack/logs/api-out.log
```

### 3. Apache Logs

```bash
# Error logs
tail -f /www/wwwlogs/taisanso.id.vn-error.log

# Access logs
tail -f /www/wwwlogs/taisanso.id.vn-access.log
```

### 4. Disk Usage

```bash
# Check disk space
df -h

# Check project size
du -sh /www/wwwroot/greentrack
du -sh /www/wwwroot/greentrack/node_modules
```

---

## 🔧 Troubleshooting

### ❌ Webhook không trigger

**Check 1: Webhook server có chạy không?**

```bash
pm2 list | grep webhook-server
curl http://localhost:9000/health
```

**Check 2: Apache proxy có đúng không?**

```bash
# Test từ local
curl -X POST https://taisanso.id.vn/webhook \
  -H "X-Gitlab-Token: YOUR_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"object_kind":"push","ref":"refs/heads/main"}'
```

**Check 3: GitLab webhook logs**

GitLab → Settings → Webhooks → Edit → Recent Deliveries

### ❌ Build failed: Unexpected end of file in JSON

**Nguyên nhân**: File JSON (thường là package.json) bị hỏng do line ending (CRLF vs LF) không đồng nhất giữa Windows và Linux

**Giải pháp**:

1. **Trên server, xóa và clone lại với line ending đúng**:
   ```bash
   cd /www/wwwroot
   rm -rf greentrack
   
   # Configure git để tự động convert line ending
   git config --global core.autocrlf input
   
   # Clone lại
   git clone git@gitlab.com:luongtranhieu0504/green-track.git greentrack
   cd greentrack
   
   # Verify package.json
   head -5 package.json  # Phải bắt đầu với dấu "{"
   ```

2. **Nếu vẫn lỗi, convert line ending thủ công**:
   ```bash
   cd /www/wwwroot/greentrack
   
   # Convert tất cả JSON files
   find . -name "*.json" -type f -exec dos2unix {} \;
   
   # Hoặc dùng sed nếu không có dos2unix
   find . -name "*.json" -type f -exec sed -i 's/\r$//' {} \;
   ```

3. **Clear và reinstall node_modules**:
   ```bash
   rm -rf node_modules package-lock.json
   rm -rf apps/admin-dashboard/node_modules apps/admin-dashboard/package-lock.json
   npm cache clean --force
   npm install
   ```

4. **Retry build**:
   ```bash
   ./node_modules/.bin/nx build api
   ./node_modules/.bin/nx build admin-dashboard --configuration=production
   ```

**Lưu ý**: Project đã có `.gitattributes` để tự động xử lý line ending, nhưng cần clone lại để áp dụng.

### ❌ Deploy script fail

**Check logs:**

```bash
tail -100 /www/wwwroot/greentrack/deploy.log
```

**Common issues:**

1. **Git pull failed**: Check SSH key hoặc permissions
   ```bash
   cd /www/wwwroot/greentrack
   git pull origin main
   ```

2. **Build failed**: Check Node.js version hoặc dependencies
   ```bash
   node --version  # Phải là 20.x
   npm install
   ```

3. **PM2 restart failed**: Check PM2 process name
   ```bash
   pm2 list
   pm2 restart greentrack-api-prod
   ```

### ❌ Permission denied

```bash
# Fix ownership
chown -R www:www /www/wwwroot/greentrack
chown -R www:www /www/wwwroot/taisanso.id.vn

# Fix permissions
chmod +x /www/wwwroot/greentrack/deploy.sh
chmod -R 755 /www/wwwroot/greentrack
```

### ❌ 502 Bad Gateway

**Check PM2:**

```bash
pm2 list
pm2 logs greentrack-api-prod --lines 50
```

**Check port:**

```bash
netstat -tulpn | grep 3000
lsof -i :3000
```

**Restart services:**

```bash
pm2 restart greentrack-api-prod
systemctl restart apache2
```

### ❌ Frontend không cập nhật

**Clear cache:**

```bash
# Clear browser cache
# Hoặc hard reload: Ctrl+Shift+R

# Check file timestamps
ls -lt /www/wwwroot/taisanso.id.vn/

# Verify files copied
diff -r /www/wwwroot/greentrack/dist/apps/admin-dashboard/ /www/wwwroot/taisanso.id.vn/
```

---

## 🎯 Best Practices

### 1. Backup trước khi deploy

```bash
# Thêm vào đầu deploy.sh
BACKUP_DIR="/www/backup/greentrack"
mkdir -p "$BACKUP_DIR"
tar -czf "$BACKUP_DIR/backup-$(date +%Y%m%d-%H%M%S).tar.gz" \
  /www/wwwroot/greentrack/dist \
  /www/wwwroot/taisanso.id.vn
```

### 2. Rollback script

Tạo file rollback:

```bash
nano /www/wwwroot/greentrack/rollback.sh
```

```bash
#!/bin/bash

BACKUP_DIR="/www/backup/greentrack"
LATEST_BACKUP=$(ls -t $BACKUP_DIR/*.tar.gz | head -1)

echo "Rolling back to: $LATEST_BACKUP"

# Extract backup
tar -xzf "$LATEST_BACKUP" -C /

# Restart PM2
pm2 restart greentrack-api-prod

echo "Rollback completed!"
```

### 3. Health check before switch

Deploy script đã có health check, đảm bảo không bỏ qua bước này.

### 4. Log rotation

```bash
# Setup logrotate
nano /etc/logrotate.d/greentrack
```

```
/www/wwwroot/greentrack/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    missingok
    create 0640 www www
}
```

### 5. Monitor deployment frequency

```bash
# View deploy history
cat /www/wwwroot/greentrack/deploy.log | grep "Deployment completed"
```

---

## 🎉 Workflow Hoàn chỉnh

### Development Flow

```
1. Developer code → commit → push to develop branch
                                    ↓
2. GitLab Webhook → Trigger deploy.sh
                                    ↓
3. Server: git pull → npm install → build
                                    ↓
4. Deploy frontend → Restart API
                                    ↓
5. Health check → Send notification (optional)
```

### Production Flow

```
1. Merge develop → main
           ↓
2. GitLab Webhook → Deploy to production
           ↓
3. Automated testing (optional)
           ↓
4. Rollback if failed
```

---

## 📞 Support

- **GitLab Webhooks**: https://docs.gitlab.com/ee/user/project/integrations/webhooks.html
- **PM2 Docs**: https://pm2.keymetrics.io/docs/
- **aaPanel**: https://www.aapanel.com/

---

**🎉 Happy Auto-Deploying!**
