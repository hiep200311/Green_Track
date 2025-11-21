-- Init script for MySQL
-- Tạo database nếu chưa tồn tại
CREATE DATABASE IF NOT EXISTS greentrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Grant quyền cho user
GRANT ALL PRIVILEGES ON greentrack.* TO 'greentrack_user'@'%';
FLUSH PRIVILEGES;
