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
2. Replace bằng danh sách các công trình
3. Mỗi công trình: 2.2.5.[số] + Loại + Trạng thái → Hình ảnh (nếu có) → Thuyết minh
4. Ngăn cách bằng `---`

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

## 12B. CHI TIẾT KHÍ NHÀ KÍNH PHÁT SINH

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
- `{{refrigerant_leakage_count}}`
- `{{total_refrigerant_co2e}}`

**Cấu trúc bảng header:**
| STT | Tháng | Nguồn phát tán | Loại môi chất | Lượng nạp (kg) | Số thiết bị | Nguồn DL | GWP | HSCD | Phát thải (tCO₂e) |

---

## 16. SCOPE 1 - NƯỚC THẢI SINH HOẠT

**Marker:**
```
{{TABLE:WASTEWATER_EMISSION}}
```

**Placeholders:**
- `{{wastewater_emission_count}}`
- `{{total_wastewater_co2e}}`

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
