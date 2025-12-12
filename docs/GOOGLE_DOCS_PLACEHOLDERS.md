# Google Docs Placeholders - Báo cáo Kiểm kê KNK

## QUY ƯỚC

Với Google Docs và Apps Script, sử dụng cú pháp:
- `{{placeholder}}` - Giá trị đơn lẻ
- `{{TABLE:table_name}}` - Marker cho bảng động (Apps Script sẽ xử lý)
- `{{IMAGE:image_key}}` - Marker cho hình ảnh

**Lưu ý**: Google Docs không tự động loop như docxtemplater. Apps Script sẽ tìm marker và chèn dữ liệu động.

---

## 1. METADATA & DATES

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{{generated_at}}` | Ngày giờ tạo báo cáo | 05/12/2025 14:30 |
| `{{generated_date}}` | Ngày tạo báo cáo | 05/12/2025 |
| `{{current_year}}` | Năm hiện tại | 2025 |

---

## 2. THÔNG TIN CÔNG TY

| Placeholder | Mô tả |
|-------------|-------|
| `{{company_name}}` | Tên công ty |
| `{{company_sector}}` | Ngành nghề |
| `{{company_address}}` | Địa chỉ công ty |
| `{{company_city}}` | Thành phố |
| `{{company_country}}` | Quốc gia |

---

## 3. THÔNG TIN CƠ SỞ

| Placeholder | Mô tả |
|-------------|-------|
| `{{facility_name}}` | Tên cơ sở |
| `{{facility_capacity}}` | Công suất |
| `{{facility_address}}` | Địa chỉ cơ sở |
| `{{facility_business_license}}` | Giấy phép kinh doanh |

---

## 4. THÔNG TIN BÁO CÁO

| Placeholder | Mô tả |
|-------------|-------|
| `{{report_year}}` | Năm báo cáo |
| `{{report_period_start}}` | Ngày bắt đầu |
| `{{report_period_end}}` | Ngày kết thúc |
| `{{report_control_method}}` | Phương pháp kiểm soát |
| `{{report_description}}` | Mô tả báo cáo |

---

## 5. ĐẠI DIỆN PHÁP LUẬT

| Placeholder | Mô tả |
|-------------|-------|
| `{{rep_full_name}}` | Họ và tên |
| `{{rep_date_of_birth}}` | Ngày sinh |
| `{{rep_nationality}}` | Quốc tịch |
| `{{rep_position_title}}` | Chức danh |
| `{{rep_contact_address}}` | Địa chỉ liên lạc |
| `{{rep_phone}}` | Điện thoại |
| `{{rep_email}}` | Email |

---

## 6. DANH MỤC THIẾT BỊ

**Marker trong Google Docs:**
```
{{TABLE:EQUIPMENT}}
```

Apps Script sẽ tìm marker này, tạo/tìm bảng gần nhất và thêm dữ liệu.

**Cấu trúc bảng cần tạo trước (header row):**
| STT | Tên thiết bị | Nhãn hiệu | Công suất | Nhiên liệu | Số lượng | Ghi chú |

**Số lượng:** `{{equipment_count}}`

---

## 7. QUY TRÌNH SẢN XUẤT

**Marker (không phải bảng):**
```
{{PRODUCTION_PROCESSES}}
```

**Số lượng:** `{{production_process_count}}`

**Cấu trúc mỗi quy trình:**
```
Quy trình [số]:

[Hình ảnh sơ đồ quy trình]

Thuyết minh:
[Text thuyết minh - có thể nhiều đoạn văn]

---
```

**Backend sẽ:**
1. Tìm marker `{{PRODUCTION_PROCESSES}}`
2. Replace bằng danh sách các quy trình
3. Mỗi quy trình: Tiêu đề → Hình ảnh → Thuyết minh
4. Ngăn cách bằng `---`

---

## 8. CÔNG TRÌNH XỬ LÝ

**Marker (không phải bảng):**
```
{{WASTEWATER_PROCESSES}}
```

**Số lượng:** `{{wastewater_process_count}}`

**Cấu trúc mỗi công trình:**
```
2.2.5.[số] [Loại xử lý]
Trạng thái: [Có xử lý / Không có xử lý]

[Hình ảnh sơ đồ công trình - nếu có]

Thuyết minh:
[Text thuyết minh - có thể nhiều đoạn văn]

---
```

**Backend sẽ:**
1. Tìm marker `{{WASTEWATER_PROCESSES}}`
2. **Nếu không có dữ liệu** (`wastewater_process_count === 0`):
   - **XÓA** toàn bộ marker và text xung quanh
   - Xóa cả dòng "Cơ sở có {{wastewater_process_count}} công trình xử lý:"
   - Xóa section 2.2.5 nếu không có công trình nào
3. **Nếu có dữ liệu**: Replace bằng danh sách các công trình
4. Mỗi công trình: 2.2.5.[số] + Loại + Trạng thái → Hình ảnh (nếu có) → Thuyết minh
5. Ngăn cách bằng `---`

**Dữ liệu nguồn:** Bảng `WastewaterTreatmentProcess`
- Lấy từ `facility.wastewaterTreatmentProcesses`
- Nếu `facility.wastewaterTreatmentProcesses.length === 0` → Xóa marker

---

## 9. RANH GIỚI ĐỊA LÝ

| Placeholder | Mô tả |
|-------------|-------|
| `{{boundary_east}}` | Phía Đông giáp |
| `{{boundary_west}}` | Phía Tây giáp |
| `{{boundary_south}}` | Phía Nam giáp |
| `{{boundary_north}}` | Phía Bắc giáp |

---

## 10. HẠNG MỤC CÔNG TRÌNH

**Marker:**
```
{{TABLE:CONSTRUCTION_ITEMS}}
```

**Placeholders:**
- `{{construction_item_count}}` - Số lượng
- `{{total_construction_area}}` - Tổng diện tích

**Cấu trúc bảng header:**
| STT | Hạng mục công trình | Diện tích (m²) | Tỷ lệ (%) | Ghi chú |

---

## 11. QUY MÔ

| Placeholder | Mô tả |
|-------------|-------|
| `{{scale_facility_area_m2}}` | Diện tích cơ sở (m²) |
| `{{scale_boundary_method}}` | Ranh giới tổ chức |
| `{{scale_project_location}}` | Vị trí dự án |
| `{{scale_emission_boundary_desc}}` | Mô tả ranh giới phát thải |
| `{{scale_labor_count}}` | Số lượng lao động |
| `{{scale_work_hours_per_shift}}` | Giờ làm việc/ca |
| `{{scale_shifts_per_day}}` | Số ca/ngày |
| `{{scale_working_days_per_month}}` | Ngày làm việc/tháng |
| `{{scale_design_capacity}}` | Công suất thiết kế |
| `{{scale_initial_capital}}` | Vốn điều lệ ban đầu |

**Sơ đồ tổ chức:**
```
{{IMAGE:ORG_CHART}}
```

---

## 11A. SẢN PHẨM / SẢN LƯỢNG

**Marker:**
```
{{TABLE:PRODUCT_OUTPUTS}}
```

**Placeholders:**
- `{{product_output_count}}` - Số lượng sản phẩm
- `{{product_names_list}}` - Danh sách tên sản phẩm ngăn cách bằng dấu phẩy

**Ví dụ:**
```
{{product_names_list}} → "Giấy Kraft, Giấy Duplex, Giấy Carton"
```

**Cấu trúc bảng header:**
| STT | Tên sản phẩm | Đơn vị tính | Sản lượng |

**Dữ liệu nguồn:** Bảng `ScaleProductOutput`
- `sortOrder` → STT
- `productName` → Tên sản phẩm
- `unit` → Đơn vị tính
- `outputAmount` → Sản lượng

---

## 11A-1. BẢNG TỔNG HỢP LƯỢNG NHIÊN LIỆU TIÊU THỤ (Theo hình 1)

**Marker:**
```
{{TABLE:FUEL_CONSUMPTION_SUMMARY}}
```

**Mô tả:**
Bảng tổng hợp lượng nhiên liệu/tài nguyên tiêu thụ trong năm, tổng hợp từ tất cả các scope.

**Cấu trúc bảng header:**
| STT | Danh Mục | Đơn vị | Khối lượng |

**Dữ liệu nguồn:**
- **Scope 2 - Điện**: Tổng từ `Scope2ElectricityEmission.electricityAmount` (12 tháng) → Đơn vị: kWh/năm
- **Scope 1 - Nước thải**: Tổng từ `DomesticWastewaterEmission.wastewaterVolume` (12 tháng) → Đơn vị: m³/năm
- **Scope 1 - Nhiên liệu cố định**: Tổng từ `Scope1StationaryCombustion.amount` group by fuelType
- **Scope 1 - Nhiên liệu di động**: Tổng từ `Scope1MobileCombustion.amount` group by fuelType

**Ví dụ output:**
| STT | Danh Mục | Đơn vị | Khối lượng |
|-----|----------|--------|------------|
| 1 | Điện | kWh/năm | 7,569,600 |
| 2 | Nước | m³/năm | 56,726 |
| 3 | Nhiên liệu | | |
| | Dầu DO | lít | 105,424 |
| | Xăng | lít | 8,500 |
| | LPG | kg | 1,200 |

**Lưu ý:**
- Dòng "Nhiên liệu" là header, không có giá trị khối lượng
- Các loại nhiên liệu con được indent hoặc prefix bằng dấu gạch ngang
- Tổng hợp CỘNG nhiên liệu cùng loại từ cả đốt cháy cố định và di động

---

## 11B. CÁC BỂ HẤP THỤ KHÍ NHÀ KÍNH

**Marker:**
```
{{TABLE:CARBON_SINKS}}
```

**Placeholders:**
- `{{carbon_sink_count}}` - Số lượng bể hấp thụ (chỉ tính những sink có `isDisplayed = true`)
- `{{total_absorption_tco2}}` - Tổng lượng hấp thụ (tCO₂/năm)
- `{{carbon_sink_area_ha}}` - Tổng diện tích các bể hấp thụ (ha)
- `{{carbon_sink_absorption_factor}}` - Hệ số hấp thụ trung bình

**Cấu trúc bảng header (sau khi đơn giản hóa - 4 cột):**
| STT | Diện tích (ha) | Hệ số hấp thụ | Hấp thụ (tCO₂/năm) |

**Dữ liệu nguồn:** Bảng `ScaleCarbonSink` (sau refactoring)
- `areaHa` → Diện tích (ha) - **bắt buộc**
- `absorptionFactor` → Hệ số hấp thụ (mặc định 2.0) - **bắt buộc**
- `absorptionTCo2` → Hấp thụ (tCO₂/năm) = `areaHa × absorptionFactor` - **tự động tính**
- `isDisplayed` → Hiển thị trong báo cáo (true/false) - **mặc định true**

**Lưu ý quan trọng:**
- Chỉ hiển thị những carbon sink có `isDisplayed = true`
- Backend đã lọc sẵn: `carbonSinks.filter(s => s.isDisplayed)`
- Các field cũ đã bị XÓA: `sinkType`, `hasCondition`, `sortOrder`, `notes`

**Công thức tính:**
```
Hấp thụ (tCO₂/năm) = Diện tích (ha) × Hệ số hấp thụ
Mặc định: Hệ số hấp thụ = 2.0 tCO₂/ha/năm
```

**Ví dụ:**
```
Diện tích = 1.13 ha
Hệ số = 2.0
Hấp thụ = 1.13 × 2.0 = 2.26 tCO₂/năm
```

**Cấu trúc dữ liệu trả về:**
```json
{
  "carbon_sinks": [
    {
      "cs_stt": 1,
      "cs_area_ha": "1.13",
      "cs_absorption_factor": "2.00",
      "cs_absorption_tco2": "2.26"
    }
  ],
  "carbon_sink_count": 1,
  "total_absorption_tco2": "2.26",
  "carbon_sink_area_ha": "1.13",
  "carbon_sink_absorption_factor": "2.00"
}
```

---

## 11B-1. BẢNG PHÂN TÍCH LƯỢNG NHIÊN LIỆU TIÊU THỤ (Theo hình 2)

**Marker:**
```
{{TABLE:FUEL_BREAKDOWN}}
```

**Mô tả:**
Bảng phân tích chi tiết lượng nhiên liệu tiêu thụ theo loại, với các cột động tùy theo nhiên liệu thực tế được sử dụng.

**Đặc điểm:**
- **Số cột thay đổi động** tùy theo số loại nhiên liệu có trong dữ liệu
- **Gộp nhiên liệu cùng loại** từ cả đốt cháy cố định và di động
- Ví dụ: Nếu có Dầu DO (cố định) + Dầu DO (di động) → Gộp thành 1 cột "Lượng dầu DO sử dụng"

**Cấu trúc bảng header (động):**
| Lượng nhiên liệu tiêu thụ | | | | Nguồn dữ liệu |
|---------------------------|---|---|---|---------------|
| Lượng dầu DO sử dụng | Lượng xăng sử dụng | Khối lượng gas | ... | |
| (lít) | (lít) | (kg) | | |

**Dữ liệu nguồn:**
- `Scope1StationaryCombustion` - Đốt cháy cố định
- `Scope1MobileCombustion` - Đốt cháy di động

**Thuật toán xử lý:**
1. Lấy tất cả records từ Scope1StationaryCombustion và Scope1MobileCombustion
2. Group by `fuelEmissionFactor.fuelType` (tên nhiên liệu)
3. Với mỗi loại nhiên liệu:
   - Tạo 1 cột header: "Lượng [tên nhiên liệu] sử dụng"
   - Tạo 1 cột sub-header: đơn vị từ field `unit` (lít, kg, m³, ...)
   - Tính tổng: SUM của `amount` từ cả cố định và di động
4. Thêm cột cuối: "Nguồn dữ liệu"

**Ví dụ dữ liệu:**

**Case 1: Có 2 loại nhiên liệu (Dầu DO + Xăng)**
| Lượng nhiên liệu tiêu thụ | | Nguồn dữ liệu |
|---------------------------|---|---------------|
| Lượng dầu DO sử dụng | Lượng xăng sử dụng | |
| (lít) | (lít) | |
| 1,853 | 455,000 | Thống kê, biên bản giao nhận |

**Case 2: Có 3 loại nhiên liệu (Dầu DO + Xăng + Gas LPG)**
| Lượng nhiên liệu tiêu thụ | | | Nguồn dữ liệu |
|---------------------------|---|---|---------------|
| Lượng dầu DO sử dụng | Lượng xăng sử dụng | Khối lượng gas | |
| (lít) | (lít) | (kg) | |
| 105,424 | 8,500 | 5,232 | Thống kê, biên bản giao nhận |

**Backend logic:**
```typescript
// Pseudo-code
const fuelGroups = new Map<string, { amount: number, unit: string }>();

// Gộp từ cố định
stationaryCombustions.forEach(sc => {
  const fuelType = sc.fuelEmissionFactor.fuelType;
  const current = fuelGroups.get(fuelType) || { amount: 0, unit: sc.unit };
  current.amount += sc.amount;
  fuelGroups.set(fuelType, current);
});

// Gộp từ di động
mobileCombustions.forEach(mc => {
  const fuelType = mc.fuelEmissionFactor.fuelType;
  const current = fuelGroups.get(fuelType) || { amount: 0, unit: mc.unit };
  current.amount += mc.amount;
  fuelGroups.set(fuelType, current);
});

// Tạo dynamic columns
const fuelBreakdownColumns = Array.from(fuelGroups.entries()).map(([fuelType, data]) => ({
  header: `Lượng ${fuelType} sử dụng`,
  unit: `(${data.unit})`,
  value: formatNumber(data.amount)
}));
```

**Placeholders:**
- `{{fuel_breakdown_columns}}` - Mảng các cột nhiên liệu động
- `{{fuel_breakdown_data_source}}` - Nguồn dữ liệu chung (mặc định: "Thống kê, biên bản giao nhận")

**Lưu ý:**
- Bảng này phức tạp hơn vì số cột **không cố định**
- Apps Script cần xử lý việc merge header row cho "Lượng nhiên liệu tiêu thụ"
- Nếu không có nhiên liệu nào → không hiển thị bảng này

---

## 12. PHẠM VI NHẬN DIỆN NGUỒN PHÁT THẢI

**Marker:**
```
{{TABLE:EMISSION_SOURCES}}
```

**Cấu trúc bảng header:**
| Phân loại | Nguồn phát thải | Hoạt động/thiết bị | GHG phát sinh |

Apps Script sẽ:
1. Thêm header **Phạm vi 1** (bold, merge 4 cột)
2. Thêm rows của Scope 1
3. Thêm header **Phạm vi 2**
4. Thêm rows của Scope 2
5. Nếu có Scope 3: thêm header + rows

**Placeholders số lượng:**
- `{{scope1_source_count}}`
- `{{scope2_source_count}}`
- `{{scope3_source_count}}`

---

## 12C. BẢNG CHI TIẾT PHÁT THẢI THEO LOẠI NHIÊN LIỆU (Scope 1)

**Mô tả:**
Tạo các bảng động cho TỪNG LOẠI NHIÊN LIỆU trong Scope 1, bao gồm cả đốt cháy cố định và di động.

**Đặc điểm:**
- **Số lượng bảng thay đổi động** tùy theo số loại nhiên liệu được sử dụng
- Mỗi loại nhiên liệu có 1 bảng riêng với: Tiêu đề → Text mô tả → Bảng dữ liệu
- Tách riêng nguồn cố định và nguồn di động

---

### 12C-1. ĐỐT CHÁY CỐ ĐỊNH - THEO LOẠI NHIÊN LIỆU

**Marker:**
```
{{STATIONARY_FUEL_TABLES}}
```

**Cấu trúc mỗi bảng:**

1. **Tiêu đề:**
```
Nguồn đốt cháy cố định - [Tên nhiên liệu]
```
Ví dụ: "Nguồn đốt cháy cố định - Dầu DO"

2. **Đoạn text mô tả:**
```
Kết quả tính toán phát thải từ nguồn đốt cháy cố định sử dụng [Tên nhiên liệu] là [X.XX] tấn CO₂e, được tính toán chi tiết trong bảng sau:
```

3. **Bảng dữ liệu:**
| Lượng [Tên nhiên liệu] sử dụng ([Đơn vị]) | Khối lượng (kg) | Nhiệt trị (TJ/Gg) | Tổng CO₂e phát thải (tấn) |

**Dữ liệu nguồn:** Bảng `Scope1StationaryCombustion`
- Group by `fuelEmissionFactor.fuelType`
- Mỗi group tạo 1 bảng riêng

**Mapping fields:**
- `amount` → Lượng nhiên liệu sử dụng
- `unit` → Đơn vị (lít, kg, m³, ...)
- `mass` → Khối lượng (kg)
- `nvc` (Net Calorific Value) → Nhiệt trị (TJ/Gg)
- `emissionCo2e` → Tổng CO₂e phát thải (tấn)

**Ví dụ output:**

**Bảng 1: Dầu DO**
```
Nguồn đốt cháy cố định - Dầu DO

Kết quả tính toán phát thải từ nguồn đốt cháy cố định sử dụng Dầu DO là 5.67 tấn CO₂e, được tính toán chi tiết trong bảng sau:

| Lượng Dầu DO sử dụng (lít) | Khối lượng (kg) | Nhiệt trị (TJ/Gg) | Tổng CO₂e phát thải (tấn) |
|---------------------------|----------------|-------------------|--------------------------|
| 1,853 | 1,556.52 | 42.6 | 5.67 |
```

**Bảng 2: Xăng** (nếu có)
```
Nguồn đốt cháy cố định - Xăng

Kết quả tính toán phát thải từ nguồn đốt cháy cố định sử dụng Xăng là 856.32 tấn CO₂e, được tính toán chi tiết trong bảng sau:

| Lượng Xăng sử dụng (lít) | Khối lượng (kg) | Nhiệt trị (TJ/Gg) | Tổng CO₂e phát thải (tấn) |
|-------------------------|----------------|-------------------|--------------------------|
| 455,000 | 341,250 | 43.2 | 856.32 |
```

---

### 12C-2. ĐỐT CHÁY DI ĐỘNG - THEO LOẠI NHIÊN LIỆU

**Marker:**
```
{{MOBILE_FUEL_TABLES}}
```

**Cấu trúc mỗi bảng:**

1. **Tiêu đề:**
```
Nguồn đốt cháy di động - [Tên nhiên liệu]
```

2. **Đoạn text mô tả:**
```
Kết quả tính toán phát thải từ nguồn đốt cháy di động sử dụng [Tên nhiên liệu] là [X.XX] tấn CO₂e, được tính toán chi tiết trong bảng sau:
```

3. **Bảng dữ liệu:**
| Lượng [Tên nhiên liệu] sử dụng ([Đơn vị]) | Khối lượng (kg) | Nhiệt trị (TJ/Gg) | Tổng CO₂e phát thải (tấn) |

**Dữ liệu nguồn:** Bảng `Scope1MobileCombustion`
- Group by `fuelEmissionFactor.fuelType`
- Mỗi group tạo 1 bảng riêng

**Mapping fields:** (giống Stationary)
- `amount` → Lượng nhiên liệu sử dụng
- `unit` → Đơn vị
- `mass` → Khối lượng (kg)
- `nvc` → Nhiệt trị (TJ/Gg)
- `emissionCo2e` → Tổng CO₂e phát thải (tấn)

**Backend Logic:**
```typescript
// Group stationary by fuel type
const stationaryByFuel = new Map<string, Array<Scope1StationaryCombustion>>();
report.scope1StationaryCombustions.forEach(sc => {
  const fuelType = sc.fuelEmissionFactor?.fuelType || 'Không xác định';
  if (!stationaryByFuel.has(fuelType)) {
    stationaryByFuel.set(fuelType, []);
  }
  stationaryByFuel.get(fuelType).push(sc);
});

// Generate tables for each fuel type
const stationaryFuelTables = Array.from(stationaryByFuel.entries()).map(([fuelType, records]) => {
  const totalEmission = records.reduce((sum, r) => sum + Number(r.emissionCo2e), 0);
  
  return {
    sft_title: `Nguồn đốt cháy cố định - ${fuelType}`,
    sft_description: `Kết quả tính toán phát thải từ nguồn đốt cháy cố định sử dụng ${fuelType} là ${formatNumber(totalEmission, 2)} tấn CO₂e, được tính toán chi tiết trong bảng sau:`,
    sft_fuel_type: fuelType,
    sft_unit: records[0].unit,
    sft_total_emission: formatNumber(totalEmission, 2),
    sft_rows: records.map(r => ({
      sft_amount: formatNumber(r.amount),
      sft_mass: formatNumber(r.mass, 2),
      sft_nvc: formatNumber(r.nvc, 6),
      sft_emission_co2e: formatNumber(r.emissionCo2e, 2),
    }))
  };
});

// Tương tự cho mobile
```

**Example JSON Output (Stationary):**
```json
{
  "stationary_fuel_tables": [
    {
      "sft_title": "Nguồn đốt cháy cố định - Dầu DO",
      "sft_description": "Kết quả tính toán phát thải từ nguồn đốt cháy cố định sử dụng Dầu DO là 5.67 tấn CO₂e, được tính toán chi tiết trong bảng sau:",
      "sft_fuel_type": "Dầu DO",
      "sft_unit": "lít",
      "sft_total_emission": "5.67",
      "sft_rows": [
        {
          "sft_amount": "1,853",
          "sft_mass": "1,556.52",
          "sft_nvc": "42.600000",
          "sft_emission_co2e": "5.67"
        }
      ]
    },
    {
      "sft_title": "Nguồn đốt cháy cố định - LPG",
      "sft_description": "Kết quả tính toán phát thải từ nguồn đốt cháy cố định sử dụng LPG là 3.45 tấn CO₂e, được tính toán chi tiết trong bảng sau:",
      "sft_fuel_type": "LPG",
      "sft_unit": "kg",
      "sft_total_emission": "3.45",
      "sft_rows": [
        {
          "sft_amount": "1,120",
          "sft_mass": "1,120.00",
          "sft_nvc": "47.300000",
          "sft_emission_co2e": "3.45"
        }
      ]
    }
  ],
  "stationary_fuel_count": 2,
  "mobile_fuel_tables": [
    {
      "mft_title": "Nguồn đốt cháy di động - Xăng A92",
      "mft_description": "Kết quả tính toán phát thải từ nguồn đốt cháy di động sử dụng Xăng A92 là 12.34 tấn CO₂e, được tính toán chi tiết trong bảng sau:",
      "mft_fuel_type": "Xăng A92",
      "mft_unit": "lít",
      "mft_total_emission": "12.34",
      "mft_rows": [
        {
          "mft_amount": "4,500",
          "mft_mass": "3,285.00",
          "mft_nvc": "43.800000",
          "mft_emission_co2e": "12.34"
        }
      ]
    }
  ],
  "mobile_fuel_count": 1
}
```

**Placeholders:**
- `{{stationary_fuel_tables}}` - Array các bảng nhiên liệu cố định
- `{{mobile_fuel_tables}}` - Array các bảng nhiên liệu di động
- `{{stationary_fuel_count}}` - Số loại nhiên liệu cố định
- `{{mobile_fuel_count}}` - Số loại nhiên liệu di động

**Lưu ý:**
- Nếu 1 loại nhiên liệu có nhiều records → gộp thành 1 bảng với nhiều rows
- Nếu không có nhiên liệu nào → không hiển thị section này
- Text mô tả tự động tính tổng CO₂e từ tất cả records của nhiên liệu đó

---

## 12D. CHI TIẾT KHÍ NHÀ KÍNH PHÁT SINH

**Mô tả:**
Có 2 cách hiển thị: Bảng tổng hợp (grouped) hoặc 3 bảng riêng cho từng Scope.

**Cấu trúc bảng header (10 cột):**
| TT | Nguồn phát thải | Hoạt động/thiết bị | Loại nhiên liệu | CO₂ | CH₄ | N₂O | HFC | HCFC | SF₆ |

**Dữ liệu nguồn:**
Lấy từ bảng `GhgEmissionScope`, parse field `ghgEmitted` để đánh dấu "x" vào các cột tương ứng.

**Logic:**
- Nếu `ghgEmitted` chứa "CO₂" → đánh dấu "x" vào cột CO₂
- Nếu `ghgEmitted` chứa "CH₄" → đánh dấu "x" vào cột CH₄
- Nếu `ghgEmitted` chứa "N₂O" → đánh dấu "x" vào cột N₂O
- Nếu `ghgEmitted` chứa "HFC" → đánh dấu "x" vào cột HFC
- Nếu `ghgEmitted` chứa "HCFC" → đánh dấu "x" vào cột HCFC
- Nếu `ghgEmitted` chứa "SF₆" → đánh dấu "x" vào cột SF₆

---

### Tùy chọn 1: Bảng tổng hợp (Grouped Table)

**Marker:**
```
{{TABLE:GHG_DETAIL}}
```

**Mô tả:**
Bảng gộp tất cả 3 scope với header phân cách cho từng scope.

**Apps Script sẽ:**
1. Thêm header **Phạm vi 1: Phát thải KNK từ các nguồn mà cơ sở hữu hoặc kiểm soát trực tiếp** (bold, merge 10 cột)
2. Thêm rows của Scope 1
3. Thêm header **Phạm vi 2: Phát thải từ năng lượng gián tiếp**
4. Thêm rows của Scope 2
5. Nếu có Scope 3: thêm header + rows

---

### Tùy chọn 2: Bảng riêng cho từng Scope

#### Bảng Scope 1
**Marker:**
```
{{TABLE:GHG_DETAIL_SCOPE1}}
```

**Tiêu đề:** Phạm vi 1 - Phát thải KNK từ các nguồn mà cơ sở hữu hoặc kiểm soát trực tiếp

**Header cần tạo trong template:**
| TT | Nguồn phát thải | Hoạt động/thiết bị | Loại nhiên liệu | CO₂ | CH₄ | N₂O | HFC | HCFC | SF₆ |

**Ví dụ dữ liệu:**
```
| 1 | Phát thải từ hoạt động đốt cháy cố định | Máy phát điện dự phòng | Dầu DO | x | x | x | | | |
| 2 | nhiên liệu trong các thiết bị lắp đặt cố định | Bom chữa cháy | Xăng | x | x | x | | | |
| 3 | Rò rỉ môi chất lạnh | Điều hòa trung tâm | R410A | | | | x | | |
```

---

#### Bảng Scope 2
**Marker:**
```
{{TABLE:GHG_DETAIL_SCOPE2}}
```

**Tiêu đề:** Phạm vi 2 - Phát thải từ năng lượng gián tiếp

**Header cần tạo trong template:**
| TT | Nguồn phát thải | Hoạt động/thiết bị | Loại nhiên liệu | CO₂ | CH₄ | N₂O | HFC | HCFC | SF₆ |

**Ví dụ dữ liệu:**
```
| 1 | Tiêu thụ điện lưới quốc gia | Điện sản xuất | Điện | x | | | | | |
```

---

#### Bảng Scope 3
**Marker:**
```
{{TABLE:GHG_DETAIL_SCOPE3}}
```

**Tiêu đề:** Phạm vi 3 - Phát thải gián tiếp khác

**Header cần tạo trong template:**
| TT | Nguồn phát thải | Hoạt động/thiết bị | Loại nhiên liệu | CO₂ | CH₄ | N₂O | HFC | HCFC | SF₆ |

**Lưu ý:**
- Có thể sử dụng bảng tổng hợp HOẶC 3 bảng riêng, hoặc CẢ HAI
- Mỗi bảng riêng có STT đánh số lại từ 1
- Bảng tổng hợp có STT liên tục qua các scope

---

## 12C. BẢNG CON CHI TIẾT NGUỒN PHÁT THẢI

**Mô tả:**
Các bảng con đơn giản 2 cột cho từng loại nguồn phát thải. Chỉ hiển thị khi có dữ liệu tương ứng trong `GhgEmissionScope`.

---

## 12D. TEXT SUMMARY - LIỆT KÊ NGUỒN SCOPE 1

**Placeholder tổng hợp:**
```
{{scope1_summary_text}}
```

**Mô tả:**
Text tự động tạo liệt kê các nguồn phát thải Scope 1 mà cơ sở sử dụng, bao gồm:
- Danh sách nhiên liệu đốt (từ cố định + di động)
- Môi chất lạnh (nếu có)
- Nước thải (nếu có)

**Ví dụ output:**
```
Xăng A95, dầu DO, LPG (nhiên liệu đốt sử dụng cho nguồn đốt cố định và nguồn đốt di động).
Môi chất lạnh.
Nước thải (phát thải CH₄) từ xử lý nước thải.
```

---

### Chi tiết nguồn đốt cháy cố định

**Placeholder:**
```
{{stationary_summary_text}}
```

**Mô tả:**
Text chi tiết liệt kê từng loại nhiên liệu đốt cháy cố định và mục đích sử dụng.

**Ví dụ output:**
```
- Dầu DO sử dụng cho sản xuất (lò hơi), máy bơm chữa cháy và máy phát điện.
- Khí CNG sử dụng cho sản xuất (lò hơi).
- Khí LPG sử dụng cho nấu ăn.
```

**Logic:**
1. Group `scope1StationaryCombustions` theo `fuelType`
2. Với mỗi fuel type, thu thập tất cả `dataSource` (mục đích sử dụng)
3. Format: `- [Fuel Type] sử dụng cho [purpose1], [purpose2], [purpose3].`

---

### Chi tiết nguồn đốt cháy di động

**Placeholder:**
```
{{mobile_summary_text}}
```

**Mô tả:**
Text chi tiết liệt kê từng loại nhiên liệu đốt cháy di động và mục đích sử dụng.

**Ví dụ output:**
```
- Xăng sử dụng cho vận chuyển.
- Dầu diesel sử dụng cho xe tải, xe nâng.
```

**Logic:**
1. Group `scope1MobileCombustions` theo `fuelType`
2. Với mỗi fuel type, thu thập tất cả `dataSource` (mục đích sử dụng)
3. Format: `- [Fuel Type] sử dụng cho [purpose1], [purpose2].`

---

**Logic chung:**
1. Thu thập tất cả `fuelType` từ `scope1StationaryCombustions` và `scope1MobileCombustions`
2. Tạo danh sách unique fuel types, join bằng dấu phẩy
3. Thêm "(nhiên liệu đốt sử dụng cho nguồn đốt cố định và nguồn đốt di động)."
4. Nếu có `scope1RefrigerantLeakages`: thêm "Môi chất lạnh."
5. Nếu có `domesticWastewaterEmissions`: thêm "Nước thải (phát thải CH₄) từ xử lý nước thải."

---

### Bảng 1: Đốt cháy cố định
**Marker:**
```
{{TABLE:STATIONARY_SOURCE}}
```

**Cấu trúc:**
| Nguồn | Năng lượng sử dụng |

**Dữ liệu:**
- Nguồn: `activityOrEquipment`
- Năng lượng sử dụng: `sourceName`

---

### Bảng 2: Đốt cháy di động
**Marker:**
```
{{TABLE:MOBILE_SOURCE}}
```

**Cấu trúc:**
| Nguồn | Năng lượng sử dụng |

**Dữ liệu:**
- Nguồn: `activityOrEquipment`
- Năng lượng sử dụng: `sourceName`

---

### Bảng 3: phát tán
**Marker:**
```
{{TABLE:REFRIGERANT_SOURCE}}
```

**Cấu trúc:**
| Nguồn | Nhiên liệu sử dụng |

**Dữ liệu:**
- Nguồn: `activityOrEquipment`
- Nhiên liệu sử dụng: `sourceName` (R23, R32, R410A...)

---

### Bảng 4: Nước thải sinh hoạt
**Marker:**
```
{{TABLE:WASTEWATER_SOURCE}}
```

**Cấu trúc:**
| Nguồn | Nhiên liệu sử dụng |

**Dữ liệu:**
- Nguồn: `activityOrEquipment`
- Nhiên liệu sử dụng: `sourceName`

**Lưu ý:**
- Các bảng này chỉ hiển thị khi có dữ liệu trong `GhgEmissionScope` với `category` tương ứng
- Nếu không có dữ liệu, bảng sẽ không được tạo

---

## 13. SCOPE 1 - ĐỐT CHÁY CỐ ĐỊNH

**Marker:**
```
{{TABLE:STATIONARY_COMBUSTION}}
```

**Placeholders:**
- `{{stationary_combustion_count}}` - Số lượng
- `{{total_stationary_co2e}}` - Tổng phát thải

**Cấu trúc bảng header (18 cột):**
| STT | Loại NL | Lượng | Đơn vị | Nguồn DL | B | D | F1 | F2 | F3 | GWP CH₄ | GWP N₂O | C | E | G1 | G2 | G3 | G |

---

## 14. SCOPE 1 - ĐỐT CHÁY DI ĐỘNG

**Marker:**
```
{{TABLE:MOBILE_COMBUSTION}}
```

**Placeholders:**
- `{{mobile_combustion_count}}`
- `{{total_mobile_co2e}}`

**Cấu trúc: Giống Stationary (18 cột)**

---

## 15. SCOPE 1 - RÒ RỈ MÔI CHẤT LẠNH

**Marker:**
```
{{TABLE:REFRIGERANT_LEAKAGE}}
```

**Placeholders:**
- `{{refrigerant_leakage_count}}` - Số lượng records rò rỉ môi chất lạnh
- `{{total_refrigerant_co2e}}` - Tổng phát thải CO₂e từ rò rỉ (tCO₂e)
- `{{refrigerant_types_list}}` - Danh sách loại môi chất lạnh ngăn cách bằng dấu phẩy (từ bảng `Scope1RefrigerantLeakage`)

**Ví dụ:**
```
{{refrigerant_types_list}} → "R410A, R32, R134a"
```

**Dữ liệu nguồn:** Bảng `Scope1RefrigerantLeakage`
- **Nếu có dữ liệu**: Lấy unique values từ field `refrigerantType` của các records trong `report.scope1RefrigerantLeakages`
- Join bằng dấu phẩy và khoảng trắng: `refrigerantTypes.join(', ')`
- **Nếu không có dữ liệu** (`scope1RefrigerantLeakages.length === 0`): Trả về chuỗi rỗng `""`

**Backend Logic:**
```typescript
const refrigerantTypes = [...new Set(
  report.scope1RefrigerantLeakages.map(r => r.refrigerantType)
)].filter(Boolean);

const refrigerant_types_list = refrigerantTypes.length > 0 
  ? refrigerantTypes.join(', ')
  : '';
```

**Cấu trúc bảng header:**
| STT | Tháng | Nguồn phát tán | Loại môi chất | Lượng nạp (kg) | Số thiết bị | Nguồn DL | GWP | HSCD | Phát thải (tCO₂e) |

---

## 16. SCOPE 1 - NƯỚC THẢI SINH HOẠT

**Marker:**
```
{{TABLE:WASTEWATER_EMISSION}}
```

**Placeholders:**
- `{{wastewater_emission_count}}` - Số lượng records (12 tháng)
- `{{total_wastewater_co2e}}` - Tổng phát thải CO₂e từ nước thải 12 tháng (tCO₂e)
- `{{total_wastewater_volume_12months}}` - Tổng thể tích nước thải 12 tháng (m³)

**Dữ liệu nguồn:** Bảng `DomesticWastewaterEmission`
- Tổng 12 tháng: SUM của `emissionCo2e` (tCO₂e)
- Tổng thể tích: SUM của `wastewaterVolume` (m³)

**Công thức:**
```
total_wastewater_co2e = Σ(emissionCo2e của 12 tháng)
total_wastewater_volume_12months = Σ(wastewaterVolume của 12 tháng)
```

**Cấu trúc bảng header:**
| STT | Tháng | Ngày làm việc | Số NV | Nguồn DL | Nước/người/ngày | Hệ số | Thể tích NT | Phát thải |

---

## 17. SCOPE 2 - TIÊU THỤ ĐIỆN

**Marker:**
```
{{TABLE:ELECTRICITY_EMISSION}}
```

**Placeholders:**
- `{{electricity_emission_count}}` - Số lượng
- `{{total_electricity_kwh}}` - Tổng điện tiêu thụ (kWh)
- `{{total_scope2_co2e}}` - Tổng phát thải

**Cấu trúc bảng header (3 cột):**
| Tháng | Lượng điện (kWh) | Nguồn dữ liệu |

**Lưu ý:**
- Bảng **tự động thêm row tổng** ở cuối với giá trị `{{total_electricity_kwh}}`
- Row tổng: `Tổng cộng | [tổng kWh] | (trống)`
- Tổng phát thải: `{{total_scope2_co2e}}` (hiển thị bên ngoài bảng)

---

## 18. SCOPE 3 - PHÁT THẢI GIÁN TIẾP

**Marker:**
```
{{TABLE:SCOPE3_EMISSION}}
```

**Placeholders:**
- `{{scope3_emission_count}}`
- `{{total_scope3_co2e}}`

**Cấu trúc bảng header:**
| STT | Category | Mô tả hạng mục | Giá trị phát thải | Đơn vị |

---

## 19. TỔNG HỢP PHÁT THẢI

| Placeholder | Mô tả |
|-------------|-------|
| `{{total_stationary_co2e}}` | Tổng đốt cháy cố định |
| `{{total_mobile_co2e}}` | Tổng đốt cháy di động |
| `{{total_refrigerant_co2e}}` | Tổng rò rỉ ga lạnh |
| `{{total_wastewater_co2e}}` | Tổng nước thải |
| `{{total_scope1_co2e}}` | **TỔNG SCOPE 1** |
| `{{scope1_percent}}` | Tỷ lệ Scope 1 (%) |
| `{{total_scope2_co2e}}` | **TỔNG SCOPE 2** |
| `{{scope2_percent}}` | Tỷ lệ Scope 2 (%) |
| `{{total_scope3_co2e}}` | **TỔNG SCOPE 3** |
| `{{scope3_percent}}` | Tỷ lệ Scope 3 (%) |
| `{{grand_total_co2e}}` | **TỔNG CỘNG** |

---

## 20. ĐÁNH GIÁ ĐỘ KHÔNG CHẮC CHẮN

**Marker:**
```
{{TABLE:UNCERTAINTY}}
```

**Placeholders:**
- `{{uncertainty_item_count}}`
- `{{total_u_score}}`
- `{{uncertainty_level}}`

**Cấu trúc bảng header:**
| STT | Tên NL | Loại phát thải | Phương pháp TK | Nguồn hệ số | M | Mô tả M | F | Mô tả F | P | K(%) | U |

---

## VÍ DỤ TEMPLATE TRONG GOOGLE DOCS

### Trang bìa:
```
BÁO CÁO KIỂM KÊ KHÍ NHÀ KÍNH
Năm {{report_year}}

Đơn vị: {{company_name}}
Cơ sở: {{facility_name}}
Địa chỉ: {{facility_address}}

Kỳ kiểm kê: {{report_period_start}} - {{report_period_end}}
Ngày lập báo cáo: {{generated_date}}
```

### Section với bảng:
```
2.1 DANH MỤC THIẾT BỊ

Số lượng thiết bị: {{equipment_count}}

{{TABLE:EQUIPMENT}}

(Bảng sẽ được chèn tại đây bởi Apps Script)
```

### Section với quy trình sản xuất:
```
2.2 QUY TRÌNH SẢN XUẤT

Cơ sở có {{production_process_count}} quy trình sản xuất:

{{PRODUCTION_PROCESSES}}

(Các quy trình sẽ được chèn tại đây - hình ảnh + thuyết minh)
```

### Section với công trình xử lý:
```
2.3 CÔNG TRÌNH XỬ LÝ

Cơ sở có {{wastewater_process_count}} công trình xử lý:

{{WASTEWATER_PROCESSES}}

(Các công trình sẽ được chèn tại đây - hình ảnh + thuyết minh)
```

**Lưu ý:** Nếu `{{wastewater_process_count}}` = 0, toàn bộ section này (bao gồm tiêu đề 2.3, text và marker) sẽ bị xóa khỏi document.

---

## GHI CHÚ QUAN TRỌNG

### 1. Cách hoạt động:
- Template Google Docs chứa placeholders `{{...}}`
- Apps Script đọc template, fetch data từ API
- Script tìm placeholders và thay thế
- Script tìm TABLE markers và chèn bảng động
- Script tìm IMAGE markers và chèn hình ảnh

### 2. Định dạng số:
```javascript
Number(value).toLocaleString('vi-VN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4
})
```

### 3. Quy trình sản xuất & Công trình xử lý:
- **Không dùng bảng** (không phải TABLE marker)
- Đặt marker `{{PRODUCTION_PROCESSES}}` hoặc `{{WASTEWATER_PROCESSES}}`
- Backend replace bằng formatted text + hình ảnh
- Mỗi mục: Tiêu đề → Hình ảnh → Thuyết minh dài
- Ngăn cách bằng `---` (horizontal line)

### 4. Bảng động:
- Tạo bảng header trong template trước
- Đặt marker `{{TABLE:NAME}}` ngay sau bảng
- Apps Script tìm marker, backtrack tìm bảng, thêm rows

### 5. Hình ảnh:
- Marker `{{IMAGE:KEY}}`
- Apps Script download từ URL
- Chèn inline image tại vị trí marker
- Xóa marker text sau khi chèn

### 6. Conditional display:
```javascript
// Trong Apps Script
if (data.scope3_source_count > 0) {
  // Thêm section Scope 3
}
```

### 7. Performance:
- Sử dụng batch operations
- Cache các tìm kiếm text
- Limit số lần gọi API Google Docs
