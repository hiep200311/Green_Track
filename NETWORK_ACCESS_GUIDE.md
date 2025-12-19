# 🌐 Hướng dẫn truy cập GreenTrack từ máy khác

## 📋 Yêu cầu

- Máy chủ (máy chạy backend) và máy khách phải cùng mạng LAN
- Firewall phải cho phép kết nối đến port 3000 và 4200/4201

## 🖥️ Trên máy chủ (máy đang chạy code)

### 1. Kiểm tra địa chỉ IP của máy

```powershell
ipconfig
```

Tìm địa chỉ IPv4 (ví dụ: `192.168.1.100`)

### 2. Đảm bảo Firewall cho phép kết nối

```powershell
# Cho phép port 3000 (Backend API)
netsh advfirewall firewall add rule name="GreenTrack API" dir=in action=allow protocol=TCP localport=3000

# Cho phép port 4200 (Frontend Admin)
netsh advfirewall firewall add rule name="GreenTrack Admin" dir=in action=allow protocol=TCP localport=4200

# Cho phép port 4201 (Frontend User - nếu có)
netsh advfirewall firewall add rule name="GreenTrack User" dir=in action=allow protocol=TCP localport=4201
```

### 3. Khởi động lại server để áp dụng thay đổi

```bash
# Dừng các server đang chạy (Ctrl+C)
# Sau đó chạy lại:
npm run dev:api:direct
npm run dev:admin
```

Server sẽ hiển thị địa chỉ network:

```
🚀 Application is running on:
   - Local:   http://localhost:3000/api/v1
   - Network: http://192.168.1.100:3000/api/v1
```

## 💻 Trên máy khách (máy muốn truy cập)

### Cách 1: Truy cập trực tiếp qua IP (Đơn giản nhất)

1. Mở trình duyệt
2. Truy cập: `http://[IP_CUA_MAY_CHU]:4200`
   - Ví dụ: `http://192.168.1.100:4200`

3. Khi đăng ký/đăng nhập, frontend sẽ tự động gọi API qua `http://[IP_CUA_MAY_CHU]:3000`

### Cách 2: Chạy frontend local với API từ xa

1. Clone repository về máy khách
2. Tạo file `.env` trong `apps/admin-dashboard/`:

```env
VITE_API_BASE_URL=http://192.168.1.100:3000
```

3. Cài đặt và chạy:

```bash
npm install
npm run dev:admin
```

## 🔧 Troubleshooting

### Vấn đề 1: Không kết nối được

- ✅ Kiểm tra cả 2 máy cùng mạng: `ping [IP_CUA_MAY_CHU]`
- ✅ Tắt firewall tạm thời để test: `netsh advfirewall set allprofiles state off`
- ✅ Kiểm tra server đang chạy: `netstat -ano | findstr :3000`

### Vấn đề 2: CORS Error

- ✅ Đảm bảo `NODE_ENV=development` trong file `.env`
- ✅ Server đã được restart sau khi thay đổi code

### Vấn đề 3: Không đăng ký được tài khoản

- ✅ Kiểm tra database đang chạy: `docker ps` hoặc kiểm tra MySQL service
- ✅ Xem log của API server để biết lỗi cụ thể
- ✅ Kiểm tra network tab trong DevTools (F12) để xem request/response

### Vấn đề 4: Frontend không gọi đúng API

- ✅ Mở DevTools (F12) → Network tab
- ✅ Kiểm tra các request có đang gọi đến đúng IP không
- ✅ Nếu vẫn gọi localhost, cần set `VITE_API_BASE_URL` trong `.env`

## 📝 Lưu ý quan trọng

1. **Địa chỉ IP có thể thay đổi**: Nếu máy chủ khởi động lại router, IP có thể thay đổi
2. **Chỉ dùng cho development**: Cấu hình này chỉ phù hợp cho môi trường phát triển
3. **Bảo mật**: Không expose ra internet công cộng
4. **Performance**: Kết nối qua LAN sẽ nhanh hơn qua internet

## 🎯 Quick Start cho người dùng mới

**Cách nhanh nhất để test:**

1. Trên máy chủ, chạy:

   ```bash
   ipconfig
   ```

   Ghi nhớ địa chỉ IPv4 (ví dụ: 192.168.1.100)

2. Trên máy khách, mở trình duyệt và truy cập:

   ```
   http://192.168.1.100:4200
   ```

3. Đăng ký tài khoản mới và sử dụng!

Nếu gặp lỗi, xem phần Troubleshooting ở trên.
