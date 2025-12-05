# DOCX Template Placeholders - Báo cáo Kiểm kê KNK

## Quy ước
- `{placeholder}` - Giá trị đơn lẻ (text, number, date)
- `{#array}...{/array}` - Vòng lặp qua mảng
- `{#condition}...{/condition}` - Điều kiện hiển thị

---

## 1. METADATA & DATES

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{generated_at}` | Ngày giờ tạo báo cáo | 04/12/2025 14:30 |
| `{generated_date}` | Ngày tạo báo cáo | 04/12/2025 |
| `{current_year}` | Năm hiện tại | 2025 |

---

## 2. THÔNG TIN CÔNG TY

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{company_name}` | Tên công ty | Công ty TNHH ABC |
| `{company_sector}` | Ngành nghề | Sản xuất |
| `{company_address}` | Địa chỉ công ty | 123 Nguyễn Văn Linh |
| `{company_city}` | Thành phố | Hồ Chí Minh |
| `{company_country}` | Quốc gia | Việt Nam |

---

## 3. THÔNG TIN CƠ SỞ

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{facility_name}` | Tên cơ sở | Nhà máy sản xuất XYZ |
| `{facility_capacity}` | Công suất | 1,000 tấn/năm |
| `{facility_address}` | Địa chỉ cơ sở | KCN Tân Bình |
| `{facility_business_license}` | Giấy phép kinh doanh | 0123456789 |

---

## 4. THÔNG TIN BÁO CÁO

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{report_year}` | Năm báo cáo | 2024 |
| `{report_period_start}` | Ngày bắt đầu kỳ kiểm kê | 01/01/2024 |
| `{report_period_end}` | Ngày kết thúc kỳ kiểm kê | 31/12/2024 |
| `{report_control_method}` | Phương pháp kiểm soát | Kiểm soát hoạt động |
| `{report_description}` | Mô tả báo cáo | Báo cáo kiểm kê năm 2024 |

---

## 5. ĐẠI DIỆN PHÁP LUẬT

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{rep_full_name}` | Họ và tên | Nguyễn Văn A |
| `{rep_date_of_birth}` | Ngày sinh | 15/03/1980 |
| `{rep_nationality}` | Quốc tịch | Việt Nam |
| `{rep_position_title}` | Chức danh | Giám đốc |
| `{rep_contact_address}` | Địa chỉ liên lạc | 456 Lê Lợi, Q1 |
| `{rep_phone}` | Điện thoại | 0901234567 |
| `{rep_email}` | Email | nguyenvana@abc.com |

---

## 6. DANH MỤC THIẾT BỊ

**Số lượng:** `{equipment_count}`

### Vòng lặp bảng thiết bị:
```
{#equipment_list}
| {eq_stt} | {eq_name} | {eq_brand} | {eq_capacity} | {eq_fuel_type} | {eq_quantity} | {eq_notes} |
{/equipment_list}
```

| Placeholder trong vòng lặp | Mô tả |
|----------------------------|-------|
| `{eq_stt}` | Số thứ tự |
| `{eq_name}` | Tên thiết bị |
| `{eq_brand}` | Nhãn hiệu |
| `{eq_capacity}` | Công suất |
| `{eq_fuel_type}` | Loại nhiên liệu |
| `{eq_quantity}` | Số lượng |
| `{eq_notes}` | Ghi chú |

---

## 7. QUY TRÌNH SẢN XUẤT

**Số lượng:** `{production_process_count}`

### Vòng lặp:
```
{#production_processes}
Quy trình {prod_stt}:
- Sơ đồ: {prod_image_url}
- Thuyết minh: {prod_description}
{/production_processes}
```

---

## 8. CÔNG TRÌNH XỬ LÝ

**Số lượng:** `{wastewater_process_count}`

### Vòng lặp:
```
{#wastewater_processes}
| {ww_stt} | {ww_treatment_type} | {ww_has_treatment} | {ww_description} |
{/wastewater_processes}
```

| Placeholder | Mô tả |
|-------------|-------|
| `{ww_stt}` | Số thứ tự |
| `{ww_treatment_type}` | Loại xử lý (Nước thải/Khí thải/Chất thải rắn/Khác) |
| `{ww_has_treatment}` | Có xử lý (Có/Không) |
| `{ww_image_url}` | URL sơ đồ |
| `{ww_description}` | Thuyết minh |

---

## 9. RANH GIỚI ĐỊA LÝ

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{boundary_east}` | Phía Đông giáp | Đường Nguyễn Huệ |
| `{boundary_west}` | Phía Tây giáp | Nhà máy ABC |
| `{boundary_south}` | Phía Nam giáp | Sông Sài Gòn |
| `{boundary_north}` | Phía Bắc giáp | Khu dân cư |

---

## 10. HẠNG MỤC CÔNG TRÌNH

**Số lượng:** `{construction_item_count}`
**Tổng diện tích:** `{total_construction_area}` m²

### Vòng lặp:
```
{#construction_items}
| {ci_stt} | {ci_name} | {ci_area_m2} | {ci_notes} |
{/construction_items}
```

---

## 11. QUY MÔ

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{scale_facility_area_m2}` | Diện tích cơ sở (m²) | 5.000,00 |
| `{scale_boundary_method}` | Ranh giới tổ chức | Kiểm soát vận hành |
| `{scale_project_location}` | Vị trí dự án | KCN Tân Bình, HCMC |
| `{scale_emission_boundary_desc}` | Mô tả ranh giới phát thải | ... |
| `{scale_labor_count}` | Số lượng lao động | 150 |
| `{scale_work_hours_per_shift}` | Giờ làm việc/ca | 8 |
| `{scale_shifts_per_day}` | Số ca/ngày | 3 |
| `{scale_working_days_per_month}` | Ngày làm việc/tháng | 26 |
| `{scale_org_chart_url}` | URL sơ đồ tổ chức | /uploads/org-chart.png |
| `{scale_design_capacity}` | Công suất thiết kế | 1,000 tấn/năm |
| `{scale_initial_capital}` | Vốn điều lệ ban đầu (VNĐ) | 10.000.000.000 |

---

## 12. PHẠM VI NHẬN DIỆN NGUỒN PHÁT THẢI

### Cấu trúc bảng theo mẫu báo cáo:

```
| Phân loại | Nguồn phát thải | Hoạt động/thiết bị | GHG phát sinh |
|-----------|-----------------|---------------------|---------------|
| **Phạm vi 1 (phát thải KNK trực tiếp)** ||||
{#scope1_sources}
| {es_category} | {es_source_name} | {es_activity} | {es_ghg_emitted} |
{/scope1_sources}
| **Phạm vi 2 (phát thải từ năng lượng gián tiếp)** ||||
{#scope2_sources}
| {es_category} | {es_source_name} | {es_activity} | {es_ghg_emitted} |
{/scope2_sources}
{#scope3_source_count}
| **Phạm vi 3 (phát thải gián tiếp khác)** ||||
{#scope3_sources}
| {es_category} | {es_source_name} | {es_activity} | {es_ghg_emitted} |
{/scope3_sources}
{/scope3_source_count}
```

### Ví dụ dữ liệu thực tế (như hình):

**Nếu database có dữ liệu:**
```
| Phân loại | Nguồn phát thải | Hoạt động/thiết bị | GHG phát sinh |
|-----------|-----------------|---------------------|---------------|
| **Phạm vi 1 (phát thải KNK trực tiếp)** ||||
| Phát thải KNK do nhiên liệu hóa thạch | Dầu DO | - Xe nâng<br>- Sử dụng để vận hành sản xuất<br>- Máy phát điện | CO₂, CH₄, N₂O |
| Phát thải KNK do nhiên liệu hóa thạch | Xăng | - Xe vận chuyển | CO₂, CH₄, N₂O |
| Nguồn phát thải phân tán (rò rỉ) | R-22 | - Máy lạnh | HFC |
| Nguồn phát thải phân tán (rò rỉ) | R410A | - Máy lạnh | HFC |
| Nguồn phát thải phân tán (rò rỉ) | Khí sinh học | - Bể sinh học kỵ khí<br>- Hệ thống xử lý nước thải | CH₄, N₂O |
| Nguồn phát thải phân tán (rò rỉ) | Chất chữa cháy | - Bình chữa cháy CO2 | CO₂ |
| **Phạm vi 2 (phát thải từ năng lượng gián tiếp)** ||||
| Phát thải do mua điện | Điện | - Mua điện từ công ty điện lực | CO₂ |
```

### Placeholders chi tiết:

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{es_category}` | Phân loại nguồn | Phát thải KNK do nhiên liệu hóa thạch |
| `{es_source_name}` | Nguồn phát thải | Dầu DO, Xăng, R-22, Điện |
| `{es_activity}` | Hoạt động/thiết bị | - Xe nâng<br>- Máy phát điện |
| `{es_ghg_emitted}` | GHG phát sinh | CO₂, CH₄, N₂O / HFC / CO₂ |

### Số lượng nguồn theo Scope:

| Placeholder | Mô tả |
|-------------|-------|
| `{scope1_source_count}` | Số nguồn Scope 1 |
| `{scope2_source_count}` | Số nguồn Scope 2 |
| `{scope3_source_count}` | Số nguồn Scope 3 (dùng để ẩn/hiện section) |

### Lưu ý quan trọng:
- Bảng chỉ hiển thị các dòng có dữ liệu trong database
- Nếu `scope3_sources` rỗng, toàn bộ section Phạm vi 3 sẽ không hiển thị
- Mỗi Scope có header riêng biệt (dòng đậm span 4 cột)
- Cột "Hoạt động/thiết bị" có thể chứa nhiều dòng (dùng `<br>` hoặc bullet points)

---

## 13. SCOPE 1 - ĐỐT CHÁY CỐ ĐỊNH

**Số lượng:** `{stationary_combustion_count}`
**Tổng phát thải:** `{total_stationary_co2e}` tCO₂e

### Bảng chi tiết:
```
{#stationary_combustions}
| {sc_stt} | {sc_fuel_type} | {sc_amount} | {sc_unit} | {sc_data_source} |
| {sc_density} | {sc_nvc} | {sc_ef_co2} | {sc_ef_ch4} | {sc_ef_n2o} |
| {sc_gwp_ch4} | {sc_gwp_n2o} | {sc_mass} | {sc_energy_consumed} |
| {sc_emission_co2} | {sc_emission_ch4} | {sc_emission_n2o} | {sc_emission_co2e} |
{/stationary_combustions}
```

| Placeholder | Mô tả | Đơn vị |
|-------------|-------|--------|
| `{sc_stt}` | STT | - |
| `{sc_fuel_type}` | Loại nhiên liệu | - |
| `{sc_amount}` | Lượng tiêu thụ | (theo unit) |
| `{sc_unit}` | Đơn vị | lít, kg, m³ |
| `{sc_data_source}` | Nguồn dữ liệu | - |
| `{sc_density}` | Khối lượng riêng (B) | kg/lít |
| `{sc_nvc}` | Nhiệt trị (D) | TJ/Gg |
| `{sc_ef_co2}` | Hệ số CO₂ (F1) | kgCO₂/TJ |
| `{sc_ef_ch4}` | Hệ số CH₄ (F2) | kgCH₄/TJ |
| `{sc_ef_n2o}` | Hệ số N₂O (F3) | kgN₂O/TJ |
| `{sc_gwp_ch4}` | GWP CH₄ | - |
| `{sc_gwp_n2o}` | GWP N₂O | - |
| `{sc_mass}` | Khối lượng (C) | Gg |
| `{sc_energy_consumed}` | Năng lượng tiêu thụ (E) | TJ |
| `{sc_emission_co2}` | Phát thải CO₂ (G1) | kg |
| `{sc_emission_ch4}` | Phát thải CH₄ (G2) | kg |
| `{sc_emission_n2o}` | Phát thải N₂O (G3) | kg |
| `{sc_emission_co2e}` | Tổng phát thải (G) | tCO₂e |

---

## 14. SCOPE 1 - ĐỐT CHÁY DI ĐỘNG

**Số lượng:** `{mobile_combustion_count}`
**Tổng phát thải:** `{total_mobile_co2e}` tCO₂e

### Bảng chi tiết:
```
{#mobile_combustions}
| {mc_stt} | {mc_fuel_type} | {mc_amount} | {mc_unit} | {mc_data_source} |
| {mc_density} | {mc_nvc} | {mc_ef_co2} | {mc_ef_ch4} | {mc_ef_n2o} |
| {mc_gwp_ch4} | {mc_gwp_n2o} | {mc_mass} | {mc_energy_consumed} |
| {mc_emission_co2} | {mc_emission_ch4} | {mc_emission_n2o} | {mc_emission_co2e} |
{/mobile_combustions}
```

*(Tương tự stationary_combustions với prefix `mc_`)*

---

## 15. SCOPE 1 - RÒ RỈ MÔI CHẤT LẠNH

**Số lượng:** `{refrigerant_leakage_count}`
**Tổng phát thải:** `{total_refrigerant_co2e}` tCO₂e

### Bảng chi tiết:
```
{#refrigerant_leakages}
| {rl_stt} | {rl_month} | {rl_source_name} | {rl_refrigerant_type} |
| {rl_recharge_amount} | {rl_equipment_count} | {rl_data_source} |
| {rl_gwp} | {rl_hscd} | {rl_emission_co2e} |
{/refrigerant_leakages}
```

| Placeholder | Mô tả | Đơn vị |
|-------------|-------|--------|
| `{rl_stt}` | STT | - |
| `{rl_month}` | Tháng | 1-12 |
| `{rl_source_name}` | Nguồn phát tán | - |
| `{rl_refrigerant_type}` | Loại môi chất | R23, R32, R134a... |
| `{rl_recharge_amount}` | Lượng nạp bổ sung (A) | kg |
| `{rl_equipment_count}` | Số thiết bị | - |
| `{rl_data_source}` | Nguồn dữ liệu | - |
| `{rl_gwp}` | GWP (B) | - |
| `{rl_hscd}` | HSCD (C) | tấn/kg |
| `{rl_emission_co2e}` | Phát thải (D) | tCO₂e |

---

## 16. SCOPE 1 - NƯỚC THẢI SINH HOẠT

**Số lượng:** `{wastewater_emission_count}`
**Tổng phát thải:** `{total_wastewater_co2e}` tCO₂e

### Bảng chi tiết:
```
{#wastewater_emissions}
| {dw_stt} | {dw_month} | {dw_working_days} | {dw_employee_count} |
| {dw_data_source} | {dw_water_per_emp_day} | {dw_ef_co2e_per_m3} |
| {dw_wastewater_volume} | {dw_emission_co2e} |
{/wastewater_emissions}
```

| Placeholder | Mô tả | Đơn vị |
|-------------|-------|--------|
| `{dw_stt}` | STT | - |
| `{dw_month}` | Tháng | 1-12 |
| `{dw_working_days}` | Số ngày làm việc (A) | ngày |
| `{dw_employee_count}` | Số nhân viên (B) | người |
| `{dw_data_source}` | Nguồn dữ liệu | - |
| `{dw_water_per_emp_day}` | Lượng nước/người/ngày | m³ |
| `{dw_ef_co2e_per_m3}` | Hệ số phát thải | tCO₂e/m³ |
| `{dw_wastewater_volume}` | Thể tích nước thải (C) | m³ |
| `{dw_emission_co2e}` | Phát thải (D) | tCO₂e |

---

## 17. SCOPE 2 - TIÊU THỤ ĐIỆN

**Số lượng:** `{electricity_emission_count}`
**Tổng điện tiêu thụ:** `{total_electricity_kwh}` kWh
**Tổng phát thải:** `{total_scope2_co2e}` tCO₂e

### Bảng chi tiết:
```
{#electricity_emissions}
| {ee_stt} | {ee_month} | {ee_electricity_amount} | {ee_unit} |
| {ee_data_source} | {ee_ef_co2_per_kwh} | {ee_emission_co2e} |
{/electricity_emissions}
```

| Placeholder | Mô tả | Đơn vị |
|-------------|-------|--------|
| `{ee_stt}` | STT | - |
| `{ee_month}` | Tháng | 1-12 |
| `{ee_electricity_amount}` | Lượng điện (A) | kWh |
| `{ee_unit}` | Đơn vị | kWh |
| `{ee_data_source}` | Nguồn dữ liệu | - |
| `{ee_ef_co2_per_kwh}` | Hệ số phát thải (B) | tCO₂e/MWh |
| `{ee_emission_co2e}` | Phát thải (C) | tCO₂e |

---

## 18. SCOPE 3 - PHÁT THẢI GIÁN TIẾP KHÁC

**Số lượng:** `{scope3_emission_count}`
**Tổng phát thải:** `{total_scope3_co2e}` tCO₂e

### Bảng tổng hợp:
```
{#scope3_emissions}
| {s3_stt} | {s3_category} | {s3_item_name} | {s3_emission_value} | {s3_unit} |
{/scope3_emissions}
```

### Phân theo Category:

**Category 3 - Dịch vụ vận tải:**
```
{#cat3_transport}
| {s3_stt} | {s3_item_name} | {s3_emission_value} | {s3_unit} |
{/cat3_transport}
```

**Category 4 - Sử dụng sản phẩm bên ngoài:**
```
{#cat4_external}
| {s3_stt} | {s3_item_name} | {s3_emission_value} | {s3_unit} |
{/cat4_external}
```

**Category 5 - Sử dụng sản phẩm của tổ chức:**
```
{#cat5_org_products}
| {s3_stt} | {s3_item_name} | {s3_emission_value} | {s3_unit} |
{/cat5_org_products}
```

**Category 6 - Các nguồn khác:**
```
{#cat6_other}
| {s3_stt} | {s3_item_name} | {s3_emission_value} | {s3_unit} |
{/cat6_other}
```

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{s3_stt}` | STT | 1 |
| `{s3_category}` | Category | Category 3 – Dịch vụ vận tải |
| `{s3_item_name}` | Mô tả hạng mục | Vận tải thuê ngoài |
| `{s3_emission_value}` | Giá trị phát thải | 10,5000 |
| `{s3_unit}` | Đơn vị | tCO₂e |

---

## 19. TỔNG HỢP PHÁT THẢI

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{total_stationary_co2e}` | Tổng đốt cháy cố định | 150,0000 |
| `{total_mobile_co2e}` | Tổng đốt cháy di động | 80,0000 |
| `{total_refrigerant_co2e}` | Tổng rò rỉ ga lạnh | 25,0000 |
| `{total_wastewater_co2e}` | Tổng nước thải | 0,0500 |
| `{total_scope1_co2e}` | **TỔNG SCOPE 1** | 255,0500 |
| `{scope1_percent}` | Tỷ lệ Scope 1 | 65,50 |
| `{total_electricity_kwh}` | Tổng điện tiêu thụ | 500.000,00 |
| `{total_scope2_co2e}` | **TỔNG SCOPE 2** | 120,0000 |
| `{scope2_percent}` | Tỷ lệ Scope 2 | 30,80 |
| `{total_scope3_co2e}` | **TỔNG SCOPE 3** | 14,4200 |
| `{scope3_percent}` | Tỷ lệ Scope 3 | 3,70 |
| `{grand_total_co2e}` | **TỔNG CỘNG** | 389,4700 |

---

## 20. ĐÁNH GIÁ ĐỘ KHÔNG CHẮC CHẮN

**Số lượng hạng mục:** `{uncertainty_item_count}`
**Tổng U:** `{total_u_score}`
**Mức độ:** `{uncertainty_level}`

### Bảng chi tiết:
```
{#uncertainty_items}
| {ui_stt} | {ui_fuel_name} | {ui_emission_category} |
| {ui_statistical_method} | {ui_emission_factor_source} |
| {ui_m_score} | {ui_m_method_desc} |
| {ui_f_score} | {ui_f_source_desc} |
| {ui_p_score} | {ui_share_percent_k} | {ui_u_score} |
{/uncertainty_items}
```

| Placeholder | Mô tả | Ví dụ |
|-------------|-------|-------|
| `{ui_stt}` | STT | 1 |
| `{ui_fuel_name}` | Tên nhiên liệu | Dầu DO |
| `{ui_emission_category}` | Loại phát thải | Đốt cháy cố định |
| `{ui_statistical_method}` | Phương pháp thống kê | Đọc đồng hồ |
| `{ui_emission_factor_source}` | Nguồn hệ số phát thải | IPCC 2006 |
| `{ui_m_score}` | Điểm M | 2 |
| `{ui_m_method_desc}` | Mô tả phương pháp M | ... |
| `{ui_f_score}` | Điểm F | 3 |
| `{ui_f_source_desc}` | Mô tả nguồn F | ... |
| `{ui_p_score}` | Điểm P = √(M×F) | 2,4495 |
| `{ui_share_percent_k}` | Tỷ lệ K (%) | 38,5200 |
| `{ui_u_score}` | Điểm U = P×K | 0,9434 |

---

## VÍ DỤ SỬ DỤNG TRONG TEMPLATE DOCX

### Trang bìa:
```
BÁO CÁO KIỂM KÊ KHÍ NHÀ KÍNH
Năm {report_year}

Đơn vị: {company_name}
Cơ sở: {facility_name}
Địa chỉ: {facility_address}

Kỳ kiểm kê: {report_period_start} - {report_period_end}
Ngày lập báo cáo: {generated_date}
```

### Bảng thiết bị:
```
Bảng 2.1: Danh mục máy móc thiết bị

| STT | Tên thiết bị | Nhãn hiệu | Công suất | Nhiên liệu | SL |
|-----|--------------|-----------|-----------|------------|-----|
{#equipment_list}
| {eq_stt} | {eq_name} | {eq_brand} | {eq_capacity} | {eq_fuel_type} | {eq_quantity} |
{/equipment_list}

Tổng số thiết bị: {equipment_count}
```

### Bảng tổng hợp phát thải:
```
Bảng 12.1: Tổng hợp phát thải KNK

| Phạm vi | Nguồn phát thải | Phát thải (tCO₂e) | Tỷ lệ (%) |
|---------|-----------------|-------------------|-----------|
| Scope 1 | Đốt cháy cố định | {total_stationary_co2e} | - |
| Scope 1 | Đốt cháy di động | {total_mobile_co2e} | - |
| Scope 1 | Rò rỉ ga lạnh | {total_refrigerant_co2e} | - |
| Scope 1 | Nước thải sinh hoạt | {total_wastewater_co2e} | - |
| **Tổng Scope 1** | | **{total_scope1_co2e}** | **{scope1_percent}%** |
| Scope 2 | Tiêu thụ điện | {total_scope2_co2e} | {scope2_percent}% |
| Scope 3 | Phát thải gián tiếp | {total_scope3_co2e} | {scope3_percent}% |
| **TỔNG CỘNG** | | **{grand_total_co2e}** | **100%** |
```

---

## GHI CHÚ

1. **Định dạng số**: Tất cả số đã được format theo định dạng Việt Nam (dấu chấm phân cách hàng nghìn, dấu phẩy cho phần thập phân)

2. **Vòng lặp lồng nhau**: Với bảng phức tạp có header/footer, sử dụng:
   ```
   {#stationary_combustions}
   ...row data...
   {/stationary_combustions}
   ```

3. **Điều kiện hiển thị**: Kiểm tra mảng rỗng:
   ```
   {#equipment_list.length}
   Có {equipment_count} thiết bị
   {/equipment_list.length}
   {^equipment_list.length}
   Chưa có thiết bị nào
   {/equipment_list.length}
   ```

4. **Hình ảnh**: Để chèn ảnh từ URL, cần sử dụng module docxtemplater-image-module-free hoặc tương đương
