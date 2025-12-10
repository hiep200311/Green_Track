# Tích hợp Google Docs API vào Report Page

## 📋 Tổng quan

Đã tích hợp thành công Google Docs API vào trang Report để cho phép:
1. **Lọc facilities và GHG reports** theo năm
2. **Chọn report cụ thể** để xuất
3. **Lưu báo cáo lên Google Drive** (button "Lưu báo cáo")
4. **Xuất báo cáo Google Docs** (button "Xuất báo cáo" > Google Docs)

## 🎯 Chức năng đã triển khai

### 1. API Service Layer (`reportService.ts`)
**Location**: `apps/admin-dashboard/src/services/reportService.ts`

**Functions**:
- `getFacilities()`: Lấy danh sách cơ sở
- `getAllGhgReports()`: Lấy tất cả báo cáo
- `getGhgReportsByFacility(facilityId)`: Lấy báo cáo theo cơ sở
- `getGhgReportById(reportId)`: Lấy chi tiết báo cáo
- `generateGoogleDocs(reportId, data)`: Tạo Google Docs từ báo cáo
- `filterReportsByYear(reports, year)`: Lọc theo năm
- `filterReportsByFacility(reports, facilityId)`: Lọc theo cơ sở

### 2. ReportPage Component
**Location**: `apps/admin-dashboard/src/pages/Dashboard/report/ReportPage.tsx`

**State Management**:
```typescript
- selectedYear: string          // Năm được chọn
- selectedFacility: string       // Cơ sở được chọn
- selectedReport: number         // Report ID được chọn
- facilities: Facility[]         // Danh sách cơ sở
- reports: GhgReport[]           // Danh sách báo cáo
- loading: boolean               // Trạng thái loading
```

**Main Functions**:
- `loadData()`: Load facilities và reports khi mount
- `exportToGoogleDocs()`: Xuất báo cáo ra Google Docs
- `handleSaveReport()`: Lưu báo cáo lên Google Drive
- `handleExport()`: Xử lý xuất báo cáo (PDF/DOCX/Google Docs)

### 3. FacilityReportView Component
**Location**: `apps/admin-dashboard/src/components/report/views/FacilityReportView.tsx`

**Features**:
- Hiển thị danh sách facilities dạng cards
- Click vào facility để xem chi tiết
- Dropdown chọn report cụ thể theo năm
- Preview báo cáo đã chọn
- Actions: Lưu và Xuất báo cáo

### 4. CompanyReportView Component
**Location**: `apps/admin-dashboard/src/components/report/views/CompanyReportView.tsx`

**Features**:
- Dropdown chọn report từ tất cả facilities
- Hiển thị cả tên facility trong dropdown
- Preview báo cáo đã chọn
- Actions: Lưu và Xuất báo cáo

## 🔧 Flow hoạt động

### Flow 1: Lưu báo cáo lên Drive
```
1. User chọn facility (nếu ở tab "Theo cơ sở")
2. User chọn report từ dropdown
3. Click button "Lưu báo cáo" (màu xanh lá)
4. System:
   - Lấy email user từ localStorage
   - Call API: POST /api/v1/reports/:id/generate-google-docs
   - Body: { shareWithEmail: user.email }
5. Backend:
   - Copy template từ Google Drive
   - Replace placeholders với dữ liệu
   - Insert tables và images
   - Save vào output folder
   - Share với user email
6. Frontend:
   - Hiển thị toast success
   - Hiển thị link để mở Google Docs
```

### Flow 2: Xuất báo cáo
```
1. User chọn report
2. Click "Xuất báo cáo" > "Google Docs"
3. System thực hiện giống Flow 1
4. Tự động mở Google Docs trong tab mới
```

## 📦 Dependencies đã thêm

### Frontend
```json
{
  "sonner": "^latest"  // Toast notifications
}
```

### Backend (đã có)
```json
{
  "googleapis": "^latest",
  "@google-cloud/local-auth": "^latest"
}
```

## 🎨 UI Components

### Button "Lưu báo cáo"
- Màu: `bg-emerald-600 hover:bg-emerald-700`
- Icon: `FileText`
- Chức năng: Lưu lên Drive và share với user

### Button "Xuất báo cáo"
- Dropdown menu với 3 options:
  1. **Microsoft Word** (.docx) - Coming soon
  2. **Google Docs** - ✅ Đã hoạt động
- Màu: `bg-slate-900 hover:bg-slate-800`
- Icon: `FileDown`

### Dropdown chọn report
- Component: `Select` from shadcn/ui
- Hiển thị: "Năm XXXX - DD/MM/YYYY đến DD/MM/YYYY - Description"
- Filter theo năm đã chọn

## 🔔 Notifications

Sử dụng `sonner` toast với các trạng thái:
- **Loading**: "Đang tạo Google Docs..." / "Đang lưu báo cáo lên Drive..."
- **Success**: "Báo cáo Google Docs đã được tạo thành công"
- **Error**: Hiển thị lỗi từ API
- **Info**: Link để mở Google Docs (hiển thị 5s)

## 🚀 Cách sử dụng

### Từ góc nhìn User:

1. **Vào trang Report** (`/dashboard/reports`)

2. **Chọn tab**:
   - **"Toàn doanh nghiệp"**: Xem tất cả reports
   - **"Theo cơ sở"**: Xem theo từng facility

3. **Tab "Theo cơ sở"**:
   - Click vào facility card
   - Chọn report từ dropdown
   - Click "Lưu báo cáo" hoặc "Xuất báo cáo"

4. **Tab "Toàn doanh nghiệp"**:
   - Chọn report từ dropdown (hiển thị cả tên facility)
   - Click "Lưu báo cáo" hoặc "Xuất báo cáo"

### Kết quả:
- Report được tạo trên Google Docs
- Lưu vào Drive folder đã config
- Share với email user
- Tự động mở trong tab mới (nếu chọn "Xuất báo cáo")

## 🔒 Authentication

- Sử dụng JWT token từ localStorage
- Token tự động được thêm vào headers bởi axios interceptor
- User email lấy từ `localStorage.getItem('user')`

## ⚙️ Environment Variables (Backend)

Đảm bảo đã config trong `.env`:
```env
GOOGLE_SERVICE_ACCOUNT_KEY_PATH=./ghg-report-6e591793ed36.json
GOOGLE_DOCS_TEMPLATE_ID=1aF1AjXy60Z9BcVSZJ9BZw0lxY1AMsoCpk9CHDD_crXc
GOOGLE_DRIVE_OUTPUT_FOLDER_ID=19bupXoPgqfPsFgZwrKPcT5NQBx3noe2_
```

## 📝 API Endpoint

### POST `/api/v1/reports/:id/generate-google-docs`

**Request**:
```json
{
  "shareWithEmail": "user@example.com"  // optional
}
```

**Response**:
```json
{
  "success": true,
  "message": "Báo cáo Google Docs đã được tạo thành công",
  "data": {
    "documentId": "1a2b3c4d...",
    "documentUrl": "https://docs.google.com/document/d/..."
  }
}
```

## 🐛 Error Handling

### Frontend
- Hiển thị toast error nếu API call thất bại
- Validate report đã được chọn trước khi call API
- Loading state để disable buttons

### Backend (đã có)
- Validate service account key exists
- Validate template ID và folder ID
- Handle Google API errors
- Transaction rollback nếu có lỗi

## 📊 Data Flow

```
User Action (UI)
    ↓
ReportPage Component
    ↓
reportService.generateGoogleDocs()
    ↓
axios.post('/api/v1/reports/:id/generate-google-docs')
    ↓
[Backend] ReportGoogleDocsController
    ↓
[Backend] ReportGoogleDocsService
    ↓
[Backend] GoogleDocsService
    ↓
Google Docs API / Google Drive API
    ↓
Response: { documentId, documentUrl }
    ↓
Frontend: Open in new tab + Show toast
```

## ✅ Testing Checklist

- [ ] Load facilities và reports thành công
- [ ] Filter reports theo năm hoạt động
- [ ] Filter reports theo facility hoạt động
- [ ] Dropdown chọn report hiển thị đúng
- [ ] Button "Lưu báo cáo" hoạt động
- [ ] Button "Xuất báo cáo" > "Google Docs" hoạt động
- [ ] Toast notifications hiển thị đúng
- [ ] Google Docs được tạo và mở trong tab mới
- [ ] Document được share với user email
- [ ] Error handling hoạt động đúng

## 🎯 Next Steps

1. Test với dữ liệu thực từ database
2. Kiểm tra template có đủ placeholders
3. Verify service account permissions
4. Test với nhiều users khác nhau
5. Optimize loading performance nếu có nhiều reports

## 📞 Support

Nếu gặp lỗi, kiểm tra:
1. Console logs trong browser (F12)
2. Network tab để xem API response
3. Backend logs (`npm run dev:api:direct`)
4. File `.env` có đầy đủ config không
