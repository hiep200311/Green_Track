# Add Facility Feature - Documentation

## 📁 Cấu trúc thư mục

```
AddFacility/
├── constants.ts          # Hằng số (FIXED_FUELS, MOBILE_FUELS, REFRIGERANTS, DATA_SOURCES)
├── types.ts              # Định nghĩa TypeScript interfaces
├── utils.ts              # Helper functions (calculations, validation, API prep)
├── index.ts              # Export barrel file
├── TabNavigation.tsx     # Component điều hướng tabs
├── GeneralInfoTab.tsx    # Tab 1: Thông tin chung
├── EquipmentTab.tsx      # Tab 2: Danh mục thiết bị
├── Scope1Tab.tsx         # Tab 3: Phát thải trực tiếp (Scope 1)
├── Scope2Tab.tsx         # Tab 4: Phát thải gián tiếp (Scope 2)
└── OutputTab.tsx         # Tab 5: Kết quả kiểm kê
```

## 🎯 Tính năng chính

### 1. **Tab Navigation System**
- 5 tabs: General Info → Equipment → Scope 1 → Scope 2 → Output
- Progressive validation: Chỉ chuyển tab khi hoàn thành validation
- Visual indicators: Completed tabs có checkmark xanh

### 2. **Danh mục thiết bị (Equipment Tab)**
- ✅ Thêm/xóa nhiều thiết bị
- ✅ Upload ảnh quy trình sản xuất (1 lần)
- ✅ Thuyết minh quy trình (1 lần)
- Các trường: Tên thiết bị, Công suất, Nhãn hiệu, Loại nhiên liệu, Số lượng

### 3. **Scope 1 - Phát thải trực tiếp**
- **Nguồn đốt cháy cố định**: Lò hơi, máy phát điện, nồi hơi
- **Nguồn đốt cháy di động**: Xe cộ, máy móc di động
- **Nguồn phân tán/rò rỉ**: Hệ thống điều hòa, môi chất lạnh
- **Xử lý nước thải**: Nhập theo 12 tháng

### 4. **Scope 2 - Phát thải gián tiếp**
- Điện mua từ lưới quốc gia
- Nhập theo 12 tháng
- Hệ số: 0.7221 kgCO2e/kWh

### 5. **Output - Kết quả**
- Summary cards (Scope 1, Scope 2, Total)
- Bảng chi tiết phân bổ
- Visual progress bar
- Tính toán tự động theo công thức chuẩn

## 📊 Công thức tính toán

### Scope 1

```typescript
// Fixed/Mobile Combustion
emissions = activityData × emissionFactor / 1000  // tCO2e

// Fugitive Emissions
emissions = topUpAmount × GWP / 1000  // tCO2e

// Wastewater
emissions = workingDays × employeeCount × 0.05 / 1000  // tCO2e
```

### Scope 2

```typescript
// Electricity
emissions = electricityConsumption × 0.7221 / 1000  // tCO2e
```

## 🔌 Tích hợp API (Chuẩn bị sẵn)

File `utils.ts` có hàm `prepareFacilityDataForAPI()` để chuẩn bị dữ liệu gửi API:

```typescript
import { prepareFacilityDataForAPI } from './AddFacility/utils';

const apiData = prepareFacilityDataForAPI(form, results);

// POST to API
await fetch('/api/facilities', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(apiData)
});
```

## 🎨 UI/UX Features

- ✅ Responsive design (mobile-friendly)
- ✅ Progressive disclosure (tab-by-tab)
- ✅ Real-time validation
- ✅ Auto-calculation
- ✅ Clear visual feedback
- ✅ Confirmation before navigation away

## 🚀 Cách sử dụng

1. **Thông tin chung**: Điền tên cơ sở, địa chỉ, thông tin pháp lý
2. **Danh mục thiết bị**: Thêm thiết bị, upload ảnh, mô tả quy trình
3. **Scope 1**: Nhập dữ liệu nguồn phát thải trực tiếp
4. **Scope 2**: Nhập dữ liệu tiêu thụ điện theo tháng
5. **Output**: Xem kết quả và lưu

## 📝 Validation Rules

### General Info Tab
- `facilityName`: Required
- `address`: Required
- `capacity`: Required

### Equipment Tab
- `machineList`: Phải có ít nhất 1 thiết bị

### Scope 1 Tab
- Phải có ít nhất 1 trong:
  - Fixed combustion item
  - Mobile combustion item
  - Fugitive emission item

### Scope 2 Tab
- `electricity`: Phải có ít nhất 1 tháng > 0

## 🔧 Mở rộng

### Thêm nguồn phát thải mới

1. Thêm vào `constants.ts`:
```typescript
export const NEW_SOURCE = [
  { name: "Source 1", unit: "kg", factor: 2.5 }
];
```

2. Thêm vào `types.ts`:
```typescript
export interface NewSourceItem {
  name: string;
  value: string;
}
```

3. Thêm state vào `AddFacilityPageNew.tsx`

4. Tạo section mới trong `Scope1Tab.tsx` hoặc `Scope2Tab.tsx`

### Thêm hệ số phát thải mới

Cập nhật trong `constants.ts`:
```typescript
export const UPDATED_ELECTRICITY_EF = 0.75; // New value
```

## 📚 Tham khảo

- ISO 14064-1:2018: Greenhouse gases
- IPCC 2006 Guidelines
- MONRE Vietnam Emission Factors
- GHG Protocol Corporate Standard

---

**Tác giả**: Green Track Development Team  
**Ngày tạo**: November 2025  
**Version**: 1.0.0
