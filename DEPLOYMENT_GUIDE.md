# 📚 Hướng Dẫn Deploy Chi Tiết - Green Track

Tài liệu này hướng dẫn chi tiết cách deploy Green Track lên server aaPanel với Apache.

## 📋 Mục lục

- [Chuẩn bị Server](#chuẩn-bị-server)
- [Cấu hình aaPanel](#cấu-hình-aapanel)
- [Deploy Lần Đầu](#deploy-lần-đầu)
- [Update Code](#update-code)
- [Rollback](#rollback)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

---

## 🖥 Chuẩn bị Server

### 1. Yêu cầu phần cứng tối thiểu

- **RAM**: 2GB (khuyến nghị 4GB)
- **CPU**: 2 cores
- **Disk**: 20GB SSD
- **OS**: Ubuntu 20.04 LTS hoặc CentOS 7/8

### 2. Cài đặt aaPanel

```bash
# Ubuntu/Debian
wget -O install.sh http://www.aapanel.com/script/install-ubuntu_6.0_en.sh && bash install.sh aapanel

# CentOS
yum install -y wget && wget -O install.sh http://www.aapanel.com/script/install_6.0_en.sh && bash install.sh aapanel
```

Sau khi cài xong, ghi lại:
- aaPanel URL
- Username
- Password

### 3. Cài đặt Software Stack trong aaPanel

Truy cập aaPanel → **App Store**, cài đặt:

- ✅ **Apache 2.4.x**
- ✅ **MySQL 8.0.x**
- ✅ **PHP 8.x** (tùy chọn, không bắt buộc cho project này)
- ✅ **Node.js 20.x** (từ PM2 Manager hoặc cài thủ công)
- ✅ **PM2 Manager** (Extension)

### 4. Cài đặt Node.js (nếu chưa có)

SSH vào server:

```bash
# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# Verify
node -v  # Should be v20.x.x
npm -v   # Should be v10.x.x
```

### 5. Cài đặt PM2

```bash
npm install -g pm2
pm2 startup
```

Copy command output và chạy nó để PM2 tự động start khi reboot.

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
