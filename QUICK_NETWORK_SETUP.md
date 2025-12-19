# 🚀 Cấu hình nhanh để chia sẻ qua mạng

## ⚡ Quick Start (3 bước)

### Bước 1: Cấu hình Firewall (Chỉ làm 1 lần)

**Mở PowerShell với quyền Administrator:**

- Nhấn `Win + X`
- Chọn "Windows PowerShell (Admin)" hoặc "Terminal (Admin)"

**Chạy lệnh:**

```powershell
cd d:\Company\GreenNew
.\setup-firewall.ps1
```

Script sẽ tự động:

- ✅ Mở port 3000 (Backend API)
- ✅ Mở port 4200 (Admin Frontend)
- ✅ Hiển thị địa chỉ IP của bạn

### Bước 2: Khởi động lại server

**Dừng các server đang chạy** (nhấn `Ctrl+C` trong terminal)

**Chạy lại:**

```bash
npm run dev:api:direct
npm run dev:admin
```

Bạn sẽ thấy:

```
🚀 Application is running on:
   - Local:   http://localhost:3000/api/v1
   - Network: http://192.168.1.99:3000/api/v1
📊 Environment: development
🔐 CORS: All origins allowed (development mode)
```

### Bước 3: Truy cập từ máy khác

**Trên máy khác (cùng mạng WiFi/LAN):**

Mở trình duyệt và truy cập:

```
http://192.168.1.99:4200
```

_(Thay `192.168.1.99` bằng IP thực tế của máy chủ)_

**Đăng ký tài khoản mới và sử dụng!** 🎉

---

## 🔧 Nếu vẫn không đăng ký được

### Kiểm tra 1: Database đang chạy?

```bash
docker ps
# hoặc
Get-Service MySQL*
```

### Kiểm tra 2: API có nhận request không?

Xem log trong terminal chạy `npm run dev:api:direct`

### Kiểm tra 3: CORS error?

Mở DevTools (F12) → Console tab → xem có lỗi CORS không

Nếu có lỗi CORS, kiểm tra file `.env`:

```env
NODE_ENV=development
```

### Kiểm tra 4: Firewall của Windows Defender

Tạm thời tắt để test:

```powershell
# Tắt firewall (chỉ để test)
netsh advfirewall set allprofiles state off

# Bật lại sau khi test
netsh advfirewall set allprofiles state on
```

---

## 📱 Địa chỉ IP hiện tại của bạn

**Wi-Fi:** `192.168.1.99`

**URLs để chia sẻ:**

- Backend API: `http://192.168.1.99:3000/api/v1`
- Admin Panel: `http://192.168.1.99:4200`

---

## 📚 Tài liệu chi tiết

Xem file `NETWORK_ACCESS_GUIDE.md` để biết thêm chi tiết và troubleshooting.

---

## ⚠️ Lưu ý

- ✅ Chỉ dùng trong mạng nội bộ (LAN/WiFi)
- ✅ Không expose ra internet công cộng
- ✅ IP có thể thay đổi khi restart router
- ✅ Cần restart server sau khi thay đổi code backend
