# Hướng dẫn cấu hình Environment cho Google Docs Integration

## 1. Service Account Setup

### Bước 1: Tải JSON Key File
- Bạn đã tạo service account rồi, bây giờ cần tải file JSON key
- Truy cập [Google Cloud Console](https://console.cloud.google.com/)
- Vào **IAM & Admin > Service Accounts**
- Chọn service account của bạn
- Vào tab **Keys** > **Add Key** > **Create new key** > **JSON**
- Tải file JSON về

### Bước 2: Đặt file vào project
```bash
# Đặt file vào thư mục gốc của project với tên:
google-service-account.json
```

### Bước 3: Thêm vào .gitignore
```bash
# Đảm bảo file này KHÔNG bị commit lên Git
echo "google-service-account.json" >> .gitignore
```

## 2. Environment Variables

### Thêm vào file `.env` trong thư mục gốc:

```env
# Google Docs Integration
GOOGLE_SERVICE_ACCOUNT_KEY_PATH=./google-service-account.json
GOOGLE_DOCS_TEMPLATE_ID=your-template-document-id-here
GOOGLE_DRIVE_OUTPUT_FOLDER_ID=your-output-folder-id-here
```

### Cách lấy các ID:

#### GOOGLE_DOCS_TEMPLATE_ID
1. Tạo Google Doc mẫu (xem phần 3 bên dưới)
2. Mở document trong Google Docs
3. Copy ID từ URL:
   ```
   https://docs.google.com/document/d/1a2b3c4d5e6f7g8h9i0j/edit
                                    ^^^^^^^^^^^^^^^^^^^^^^^^
                                    Đây là Template ID
   ```

#### GOOGLE_DRIVE_OUTPUT_FOLDER_ID
1. Mở folder output mà bạn đã tạo
2. Copy ID từ URL:
   ```
   https://drive.google.com/drive/folders/1x2y3z4a5b6c7d8e9f0g
                                           ^^^^^^^^^^^^^^^^^^^^
                                           Đây là Folder ID
   ```

## 3. Tạo Template Document

### Bước 1: Tạo Google Doc mới
1. Tạo document mới tại folder input của bạn
2. Đặt tên: "GHG Report Template" (hoặc tên tùy thích)

### Bước 2: Thêm Placeholders
Sử dụng các placeholder sau (xem file `GOOGLE_DOCS_PLACEHOLDERS.md` để biết danh sách đầy đủ):

#### Metadata
```
Năm báo cáo: {{report.year}}
Người lập: {{report.createdBy}}
Ngày tạo: {{report.createdAt}}
```

#### Company Info
```
Tên công ty: {{company.name}}
Địa chỉ: {{company.address}}
Email: {{company.email}}
```

#### Tables - Đặt marker SAU bảng trống
```
[Tạo bảng trống với 7 cột để tham khảo format]
{{TABLE:EQUIPMENT}}

[Tạo bảng trống với 5 cột]
{{TABLE:CONSTRUCTION_ITEMS}}

[Các table markers khác:]
{{TABLE:EMISSION_SOURCES}}
{{TABLE:STATIONARY_COMBUSTION}}
{{TABLE:MOBILE_COMBUSTION}}
{{TABLE:REFRIGERANT_LEAKAGE}}
{{TABLE:WASTEWATER_EMISSION}}
{{TABLE:ELECTRICITY_EMISSION}}
{{TABLE:SCOPE3_EMISSION}}
{{TABLE:UNCERTAINTY}}
```

#### Images
```
Sơ đồ tổ chức:
{{IMAGE:ORG_CHART}}

Quy trình sản xuất:
{{IMAGE:PROCESS_DIAGRAM}}
```

### Bước 3: Share template với Service Account
1. Click **Share** trong Google Doc
2. Dán email của service account (có dạng `xxx@xxx.iam.gserviceaccount.com`)
3. Chọn role: **Editor**
4. Bỏ chọn "Notify people" (không cần gửi email)
5. Click **Share**

## 4. Cấp quyền cho Folders

### Input Folder (chứa template)
- Share với service account email
- Role: **Viewer** (chỉ cần đọc template)

### Output Folder (chứa reports đã tạo)
- Share với service account email
- Role: **Editor** (cần quyền tạo file mới)

## 5. Kiểm tra cấu hình

### Checklist:
- [ ] File `google-service-account.json` đã đặt ở thư mục gốc
- [ ] File đã thêm vào `.gitignore`
- [ ] 3 environment variables đã thêm vào `.env`
- [ ] Template document đã tạo với đầy đủ placeholders
- [ ] Template đã share với service account (Editor)
- [ ] Input folder đã share với service account (Viewer)
- [ ] Output folder đã share với service account (Editor)

## 6. Test Configuration

### Khởi động server:
```bash
npm run dev
```

### Test endpoint với Thunder Client hoặc Postman:
```
POST http://localhost:3000/api/v1/reports/:reportId/generate-google-docs
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

Body:
{
  "shareWithEmail": "user@example.com"
}
```

### Response mong đợi:
```json
{
  "success": true,
  "message": "Báo cáo Google Docs đã được tạo thành công",
  "data": {
    "documentId": "1a2b3c4d5e6f7g8h9i0j",
    "documentUrl": "https://docs.google.com/document/d/1a2b3c4d5e6f7g8h9i0j/edit"
  }
}
```

## 7. Troubleshooting

### Lỗi: "Service account key file not found"
- Kiểm tra đường dẫn trong `GOOGLE_SERVICE_ACCOUNT_KEY_PATH`
- Đảm bảo file tồn tại tại vị trí đó

### Lỗi: "Permission denied"
- Kiểm tra lại quyền share của template và folders
- Đảm bảo service account email đúng

### Lỗi: "Template not found"
- Kiểm tra `GOOGLE_DOCS_TEMPLATE_ID` đã đúng chưa
- Đảm bảo template document tồn tại và đã share

### Lỗi: "Failed to create document"
- Kiểm tra `GOOGLE_DRIVE_OUTPUT_FOLDER_ID` đã đúng chưa
- Đảm bảo service account có quyền Editor trên output folder

## 8. Production Deployment

Khi deploy lên production:

1. **Sử dụng Secret Manager**:
   - KHÔNG commit file JSON lên Git
   - Sử dụng environment variables hoặc secret management service
   - Ví dụ: AWS Secrets Manager, Azure Key Vault, Google Secret Manager

2. **Environment Variables**:
   ```bash
   # Trong production, có thể dùng biến môi trường thay vì file
   GOOGLE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'
   ```

3. **Backup**:
   - Lưu backup của service account key ở nơi an toàn
   - Nếu mất key, cần tạo lại và cấu hình lại quyền

## 9. Tích hợp Frontend

Thêm button trong trang report detail:

```typescript
// Trong component report detail
const handleGenerateGoogleDocs = async () => {
  try {
    const response = await fetch(
      `/api/v1/reports/${reportId}/generate-google-docs`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          shareWithEmail: currentUser.email 
        })
      }
    );
    
    const result = await response.json();
    
    if (result.success) {
      // Mở document trong tab mới
      window.open(result.data.documentUrl, '_blank');
      
      // Hiển thị thông báo thành công
      toast.success('Báo cáo Google Docs đã được tạo thành công!');
    }
  } catch (error) {
    toast.error('Có lỗi xảy ra khi tạo báo cáo');
    console.error(error);
  }
};

// Trong JSX
<Button onClick={handleGenerateGoogleDocs}>
  Tạo báo cáo Google Docs
</Button>
```

## Liên hệ

Nếu gặp vấn đề, kiểm tra:
1. Console logs của server (npm run dev)
2. Network tab trong browser DevTools
3. File `GOOGLE_DOCS_PLACEHOLDERS.md` để biết danh sách placeholders đầy đủ
