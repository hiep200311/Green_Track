import React, { ChangeEvent, useState } from "react";
import { Building2, Scale, Factory, ImageIcon, Trash2, Plus, Upload, Leaf } from "lucide-react";
import { FacilityFormData, ProductionProcessItem, WastewaterProcessItem, TreatmentType, ProductOutputItem, CarbonSinkItem } from "./types";
import { EMISSION_SOURCE_CONFIG } from "./emissionSourceConfig";
import { uploadProcessImage } from "../../../../services/facility.service";

// Treatment Type Options
const TREATMENT_TYPE_OPTIONS: { value: TreatmentType; label: string }[] = [
  { value: 'WASTEWATER', label: 'Xử lý nước thải' },
  { value: 'AIR_EMISSION', label: 'Xử lý khí thải' },
  { value: 'SOLID_WASTE', label: 'Xử lý chất thải rắn' },
  { value: 'OTHER', label: 'Khác (tự nhập)' },
];

interface GeneralInfoTabProps {
  form: FacilityFormData;
  onChange: (field: keyof FacilityFormData, value: any) => void;
  onDeepChange: (list: keyof FacilityFormData, index: number, field: string, value: any) => void;
  onAddRow: (list: keyof FacilityFormData, template: any) => void;
  onRemoveRow: (list: keyof FacilityFormData, index: number) => void;
  isEditingReport?: boolean;
}

const SectionCard: React.FC<{ title: string; subtitle?: string; icon: any; children: React.ReactNode }> = ({ title, subtitle, icon: Icon, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex flex-col justify-center">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">{title}</h3>
      </div>
      {subtitle && <p className="text-xs text-slate-500 mt-1 ml-12">{subtitle}</p>}
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const InputField: React.FC<any> = ({ label, required = false, className = "", ...props }) => (
  <div className={`w-full ${className}`}>
    {label && (
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </label>
    )}
    <input
      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-black shadow-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:bg-slate-100"
      {...props}
    />
  </div>
);

const GeneralInfoTab: React.FC<GeneralInfoTabProps> = ({ form, onChange, onDeepChange, onAddRow, onRemoveRow, isEditingReport = false }) => {
  const [uploadingIndex, setUploadingIndex] = useState<{ type: 'production' | 'wastewater' | 'orgChart'; index?: number } | null>(null);

  // Validation function
  const validateForm = (): boolean => {
    const errors: string[] = [];

    // Section 1: General Info
    if (!form.facilityName?.trim()) errors.push('❌ Tên cơ sở là bắt buộc');
    if (!form.capacity?.toString().trim()) errors.push('❌ Công suất là bắt buộc');
    if (!form.address?.trim()) errors.push('❌ Địa chỉ là bắt buộc');
    if (!form.businessLicense?.toString().trim()) errors.push('❌ Giấy phép kinh doanh là bắt buộc');

    // Section 1.2: Legal Representative
    if (!form.repName?.trim()) errors.push('❌ Họ tên đại diện pháp luật là bắt buộc');
    if (!form.repDob?.trim()) errors.push('❌ Ngày sinh đại diện pháp luật là bắt buộc');
    if (!form.repNationality?.trim()) errors.push('❌ Quốc tịch đại diện pháp luật là bắt buộc');
    if (!form.repTitle?.trim()) errors.push('❌ Chức danh đại diện pháp luật là bắt buộc');
    if (!form.repContactAddress?.trim()) errors.push('❌ Địa chỉ liên lạc đại diện pháp luật là bắt buộc');
    if (!form.repName || !form.repDob || !form.repNationality) errors.push('❌ Vui lòng điền đầy đủ thông tin đại diện pháp luật');

    // Section 2.1: Machines
    if (!form.machineList || form.machineList.length === 0) errors.push('❌ Cần ít nhất 1 thiết bị');

    // Section 3: Geographic Boundary
    if (!form.boundaryEast?.trim()) errors.push('❌ Ranh giới phía Đông là bắt buộc');
    if (!form.boundaryWest?.trim()) errors.push('❌ Ranh giới phía Tây là bắt buộc');
    if (!form.boundarySouth?.trim()) errors.push('❌ Ranh giới phía Nam là bắt buộc');
    if (!form.boundaryNorth?.trim()) errors.push('❌ Ranh giới phía Bắc là bắt buộc');

    // Section 4: Scale
    if (!form.landArea?.toString().trim()) errors.push('❌ Diện tích cơ sở là bắt buộc');
    if (!form.designCapacity?.toString().trim()) errors.push('❌ Công suất thiết kế là bắt buộc');
    if (!form.initialCapital?.toString().trim()) errors.push('❌ Vốn điều lệ ban đầu là bắt buộc');
    if (!form.workerCount?.toString().trim()) errors.push('❌ Số lượng lao động là bắt buộc');
    if (!form.projectLocation?.trim()) errors.push('❌ Vị trí thực hiện dự án là bắt buộc');
    if (!form.workHoursPerShift?.toString().trim()) errors.push('❌ Số giờ làm việc/ca là bắt buộc');
    if (!form.shiftsPerDay?.toString().trim()) errors.push('❌ Số ca/ngày là bắt buộc');
    if (!form.workingDaysPerMonth?.toString().trim()) errors.push('❌ Số ngày hoạt động/tháng là bắt buộc');
    if (!form.boundaryMethod) errors.push('❌ Phương pháp Ranh giới tổ chức là bắt buộc');

    if (errors.length > 0) {
      alert(errors.join('\n'));
      return false;
    }
    return true;
  };

  // Export validation function through window for parent to use
  React.useEffect(() => {
    (window as any).validateGeneralInfoTab = validateForm;
  }, [form]);

  // Handle production process image upload
  const handleProductionImageUpload = async (index: number, e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const newProcesses = [...form.productionProcesses];
      newProcesses[index] = { ...newProcesses[index], image: file };
      onChange('productionProcesses', newProcesses);

      // Upload immediately
      setUploadingIndex({ type: 'production', index });
      try {
        const result = await uploadProcessImage(file);
        const updatedProcesses = [...form.productionProcesses];
        updatedProcesses[index] = { ...updatedProcesses[index], imageUrl: result.url };
        onChange('productionProcesses', updatedProcesses);
      } catch (error) {
        console.error('Failed to upload image:', error);
        alert('❌ Lỗi khi upload ảnh');
      } finally {
        setUploadingIndex(null);
      }
    }
  };

  // Handle wastewater process image upload
  const handleWastewaterImageUpload = async (index: number, e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const newProcesses = [...form.wastewaterProcesses];
      newProcesses[index] = { ...newProcesses[index], image: file };
      onChange('wastewaterProcesses', newProcesses);

      // Upload immediately
      setUploadingIndex({ type: 'wastewater', index });
      try {
        const result = await uploadProcessImage(file);
        const updatedProcesses = [...form.wastewaterProcesses];
        updatedProcesses[index] = { ...updatedProcesses[index], imageUrl: result.url };
        onChange('wastewaterProcesses', updatedProcesses);
      } catch (error) {
        console.error('Failed to upload wastewater image:', error);
        alert('❌ Lỗi khi upload ảnh');
      } finally {
        setUploadingIndex(null);
      }
    }
  };

  // Handle org chart image upload
  const handleOrgChartUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onChange('orgChartImage', file);

      setUploadingIndex({ type: 'orgChart' });
      try {
        const result = await uploadProcessImage(file);
        onChange('orgChartImageUrl', result.url);
      } catch (error) {
        console.error('Failed to upload org chart:', error);
        alert('❌ Lỗi khi upload sơ đồ tổ chức');
      } finally {
        setUploadingIndex(null);
      }
    }
  };

  // Add new production process
  const addProductionProcess = () => {
    const newProcess: ProductionProcessItem = {
      image: null,
      description: ''
    };
    onChange('productionProcesses', [...form.productionProcesses, newProcess]);
  };

  // Remove production process
  const removeProductionProcess = (index: number) => {
    const newProcesses = form.productionProcesses.filter((_, idx) => idx !== index);
    onChange('productionProcesses', newProcesses);
  };

  // Add new wastewater process
  const addWastewaterProcess = () => {
    const newProcess: WastewaterProcessItem = {
      treatmentType: 'WASTEWATER',
      hasTreatment: true,
      image: null,
      description: ''
    };
    onChange('wastewaterProcesses', [...form.wastewaterProcesses, newProcess]);
  };

  // Remove wastewater process
  const removeWastewaterProcess = (index: number) => {
    const newProcesses = form.wastewaterProcesses.filter((_, idx) => idx !== index);
    onChange('wastewaterProcesses', newProcesses);
  };

  // Update wastewater process field
  const updateWastewaterProcess = (index: number, field: keyof WastewaterProcessItem, value: any) => {
    const newProcesses = [...form.wastewaterProcesses];
    newProcesses[index] = { ...newProcesses[index], [field]: value };
    onChange('wastewaterProcesses', newProcesses);
  };

  return (
    <div>
      {/* 0. CHỌN CƠ SỞ & NĂM BÁO CÁO */}
      <SectionCard title="0. Chọn Cơ sở & Năm Báo cáo" icon={Building2} subtitle="Chọn cơ sở hiện có hoặc tạo mới, và chỉ định năm kiểm kê">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
          {/* Facility Selection */}
          <div className="w-full">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Cơ sở
              {isEditingReport && <span className="text-xs text-slate-500 ml-2">(Không cho phép thay đổi)</span>}
            </label>
            <select
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-black shadow-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:bg-slate-100 disabled:cursor-not-allowed"
              value={form.selectedFacilityId || ''}
              disabled={!!form.selectedFacilityId || isEditingReport} // Disable if facilityId from URL or editing report
              onChange={(e) => {
                const facilityId = e.target.value;
                onChange('selectedFacilityId', facilityId || undefined);
              }}
            >
              <option value="">➕ Tạo cơ sở mới</option>
              {form.selectedFacilityId && (
                <option value={form.selectedFacilityId}>
                  {form.facilityName || `Cơ sở ID: ${form.selectedFacilityId}`}
                </option>
              )}
            </select>
            {form.selectedFacilityId && (
              <p className="text-xs text-blue-600 mt-1">
                ℹ️ {isEditingReport ? 'Cơ sở này được khóa khi chỉnh sửa báo cáo' : 'Thêm báo cáo mới cho cơ sở đã chọn'}
              </p>
            )}
          </div>

          {/* Report Year */}
          <div className="w-full">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Năm Báo cáo</label>
            <select
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-black shadow-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
              value={form.reportYear}
              onChange={(e) => {
                const year = parseInt(e.target.value);
                onChange('reportYear', year);
                onChange('reportPeriodStart', `${year}-01-01`);
                onChange('reportPeriodEnd', `${year}-12-31`);
                // TODO: Check if report exists for this facility + year
                // TODO: If exists, warn user or load existing report data
              }}
            >
              {[...Array(5)].map((_, i) => {
                const year = new Date().getFullYear() - i;
                return <option key={year} value={year}>{year}</option>;
              })}
            </select>
          </div>
        </div>

        {/* Report Period */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InputField
            type="date"
            label="Ngày bắt đầu kỳ kiểm kê"
            value={form.reportPeriodStart}
            max={form.reportPeriodEnd || undefined}
            onChange={(e: any) => onChange('reportPeriodStart', e.target.value)}
          />

          <InputField
            type="date"
            label="Ngày kết thúc kỳ kiểm kê"
            value={form.reportPeriodEnd}
            min={form.reportPeriodStart || undefined}
            onChange={(e: any) => onChange('reportPeriodEnd', e.target.value)}
          />
          {/* <div className="w-full">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phương pháp Kiểm soát</label>
            <select
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
              value={form.reportControlMethod}
              onChange={(e: any) => onChange('reportControlMethod', e.target.value)}
            >
              <option value="control">Kiểm soát hoạt động</option>
              <option value="operation">Vận hành</option>
            </select>
          </div> */}
        </div>

        <div className="mt-4">
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mô tả Báo cáo</label>
          <textarea
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-black shadow-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
            rows={3}
            value={form.reportDescription}
            onChange={(e) => onChange('reportDescription', e.target.value)}
            placeholder="Mô tả ngắn gọn về báo cáo kiểm kê này..."
          />
        </div>
      </SectionCard>

      {/* 1. THÔNG TIN CƠ SỞ */}
      <SectionCard title="1. Thông tin chung & Pháp lý" icon={Building2}>
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">
            1.1 Thông tin Cơ sở
            {isEditingReport && <span className="text-xs text-slate-500 ml-2 font-normal">(Chỉ xem, không chỉnh sửa)</span>}
          </h4>
          {isEditingReport && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-900">ℹ️ Khi chỉnh sửa báo cáo, thông tin cơ sở được khóa để tránh thay đổi nhầm. Để cập nhật cơ sở, vui lòng quay lại danh sách và bấm "Chỉnh sửa Cơ sở".</p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label="Tên cơ sở"
              required
              disabled={isEditingReport}
              value={form.facilityName}
              onChange={(e: any) => !isEditingReport && onChange("facilityName", e.target.value)}
              placeholder="Nhập tên cơ sở..."
            />
            <InputField
              type="number"
              label="Công suất"
              required
              disabled={isEditingReport}
              value={form.capacity}
              onChange={(e: any) => !isEditingReport && onChange("capacity", e.target.value)}
              placeholder="VD: 1000"
            />
            <div className="md:col-span-2">
              <InputField
                label="Địa chỉ"
                required
                disabled={isEditingReport}
                value={form.address}
                onChange={(e: any) => !isEditingReport && onChange("address", e.target.value)}
              />
            </div>
            <InputField
              label="Giấy phép kinh doanh"
              required
              disabled={isEditingReport}
              value={form.businessLicense}
              onChange={(e: any) => !isEditingReport && onChange("businessLicense", e.target.value)}
            />
          </div>
        </div>

        {/* 1.2 Đại diện pháp luật */}
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">
            1.2 Đại diện pháp luật
            {isEditingReport && <span className="text-xs text-slate-500 ml-2 font-normal">(Chỉ xem, không chỉnh sửa)</span>}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InputField
              label="Họ và tên"
              required
              disabled={isEditingReport}
              value={form.repName}
              onChange={(e: any) => !isEditingReport && onChange("repName", e.target.value)}
            />
            <InputField
              type="date"
              label="Ngày sinh"
              required
              disabled={isEditingReport}
              value={form.repDob}
              onChange={(e: any) => !isEditingReport && onChange("repDob", e.target.value)}
            />
            <InputField
              label="Quốc tịch"
              required
              disabled={isEditingReport}
              value={form.repNationality}
              onChange={(e: any) => !isEditingReport && onChange("repNationality", e.target.value)}
            />
            <InputField
              label="Chức danh"
              required
              disabled={isEditingReport}
              value={form.repTitle}
              onChange={(e: any) => !isEditingReport && onChange("repTitle", e.target.value)}
            />
            <div className="md:col-span-2">
              <InputField
                label="Địa chỉ liên lạc"
                required
                disabled={isEditingReport}
                value={form.repContactAddress}
                onChange={(e: any) => !isEditingReport && onChange("repContactAddress", e.target.value)}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 2. DANH MỤC THIẾT BỊ */}
      <SectionCard title="2. Danh mục thiết bị" subtitle="Thông tin về thiết bị, quy trình sản xuất và công nghệ" icon={Factory}>
        {/* 2.1 Danh sách thiết bị */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase">2.1 Danh mục máy móc thiết bị</h4>
            <button
              type="button"
              onClick={() => onAddRow('machineList', { name: "", capacity: "", brand: "", fuelType: "", quantity: "" })}
              className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm"
            >
              <Plus size={14} /> Thêm thiết bị
            </button>
          </div>

          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm text-left min-w-[600px]">
              <thead className="bg-slate-50 font-semibold text-slate-600">
                <tr>
                  <th className="p-3">STT</th>
                  <th className="p-3">Tên thiết bị</th>
                  <th className="p-3">Công suất</th>
                  <th className="p-3">Nhãn hiệu</th>
                  <th className="p-3">Loại nhiên liệu</th>
                  <th className="p-3 w-24">Số lượng</th>
                  <th className="p-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.machineList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 text-center font-medium text-slate-500">{idx + 1}</td>
                    <td className="p-3">
                      <input
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                        placeholder="Tên thiết bị..."
                        value={item.name}
                        onChange={(e) => onDeepChange('machineList', idx, 'name', e.target.value)}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                        placeholder="VD: 50kW"
                        value={item.capacity}
                        onChange={(e) => onDeepChange('machineList', idx, 'capacity', e.target.value)}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                        placeholder="Nhãn hiệu..."
                        value={item.brand}
                        onChange={(e) => onDeepChange('machineList', idx, 'brand', e.target.value)}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                        placeholder="VD: Điện, Dầu DO..."
                        value={item.fuelType}
                        onChange={(e) => onDeepChange('machineList', idx, 'fuelType', e.target.value)}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 text-center focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                        placeholder="1"
                        value={item.quantity}
                        onChange={(e) => onDeepChange('machineList', idx, 'quantity', e.target.value)}
                      />
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => onRemoveRow('machineList', idx)}
                        className="text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {form.machineList.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                      Chưa có thiết bị nào. Nhấn "Thêm thiết bị" để bắt đầu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2.2 Quy trình sản xuất - Multiple Processes */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase">2.2 Quy trình sản xuất</h4>
              <p className="text-xs text-slate-500 mt-1">Có thể thêm nhiều quy trình sản xuất, mỗi quy trình bao gồm sơ đồ và thuyết minh</p>
            </div>
            <button
              type="button"
              onClick={addProductionProcess}
              className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm"
            >
              <Plus size={14} /> Thêm quy trình
            </button>
          </div>

          {form.productionProcesses.length === 0 ? (
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center text-slate-400">
              <Factory className="mx-auto mb-3" size={48} strokeWidth={1.5} />
              <p className="text-sm font-medium">Chưa có quy trình sản xuất nào</p>
              <p className="text-xs mt-1">Nhấn "Thêm quy trình" để bắt đầu</p>
            </div>
          ) : (
            <div className="space-y-6">
              {form.productionProcesses.map((process, index) => (
                <div key={index} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
                  <div className="flex justify-between items-center mb-4">
                    <h5 className="text-sm font-semibold text-slate-700">Quy trình {index + 1}</h5>
                    <button
                      onClick={() => removeProductionProcess(index)}
                      className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Image Upload */}
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">Sơ đồ quy trình</label>
                      <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 flex flex-col items-center justify-center bg-white hover:bg-slate-50 cursor-pointer relative h-48 transition-colors">
                        {uploadingIndex?.type === 'production' && uploadingIndex?.index === index ? (
                          <div className="text-center text-slate-600">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto mb-2"></div>
                            <p className="text-xs font-medium">Đang upload...</p>
                          </div>
                        ) : process.imageUrl || process.image ? (
                          <img
                            src={process.image ? URL.createObjectURL(process.image) : (process.imageUrl?.startsWith('http') ? process.imageUrl : `http://localhost:3000${process.imageUrl}`)}
                            className="h-full object-contain"
                            alt={`Production process ${index + 1}`}
                          />
                        ) : (
                          <div className="text-center text-slate-400">
                            <ImageIcon className="mx-auto mb-2" size={32} strokeWidth={1.5} />
                            <p className="text-xs font-medium">Nhấn để tải ảnh</p>
                            <p className="text-xs mt-1">PNG, JPG (tối đa 5MB)</p>
                          </div>
                        )}
                        <input
                          type="file"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) => handleProductionImageUpload(index, e)}
                          accept="image/*"
                          disabled={uploadingIndex !== null}
                        />
                      </div>
                      {(process.imageUrl || process.image) && uploadingIndex?.index !== index && (
                        <button
                          onClick={() => {
                            const newProcesses = [...form.productionProcesses];
                            newProcesses[index] = { ...newProcesses[index], image: null, imageUrl: undefined };
                            onChange('productionProcesses', newProcesses);
                          }}
                          className="mt-2 text-xs text-red-600 hover:underline"
                        >
                          Xóa ảnh
                        </button>
                      )}
                    </div>

                    {/* Description */}
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">Thuyết minh quy trình</label>
                      <textarea
                        className="w-full h-48 p-3 border border-slate-300 rounded-lg text-sm text-black focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none shadow-sm"
                        placeholder="Mô tả chi tiết quy trình sản xuất..."
                        value={process.description}
                        onChange={(e) => {
                          const newProcesses = [...form.productionProcesses];
                          newProcesses[index] = { ...newProcesses[index], description: e.target.value };
                          onChange('productionProcesses', newProcesses);
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2.3 Công trình xử lý (Nước thải/Khí thải/Chất thải rắn) - Multiple Processes */}
        <div className="border-t border-slate-100 pt-6 mt-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase">2.3 Công trình xử lý</h4>
              <p className="text-xs text-slate-500 mt-1">Xử lý nước thải, khí thải, chất thải rắn hoặc loại công trình khác</p>
            </div>
            <button
              type="button"
              onClick={addWastewaterProcess}
              className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 flex items-center gap-1.5 shadow-sm"
            >
              <Plus size={14} /> Thêm công trình
            </button>
          </div>

          {form.wastewaterProcesses.length === 0 ? (
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center text-slate-400">
              <Factory className="mx-auto mb-3" size={48} strokeWidth={1.5} />
              <p className="text-sm font-medium">Chưa có công trình xử lý nào</p>
              <p className="text-xs mt-1">Nhấn "Thêm công trình" để bắt đầu</p>
            </div>
          ) : (
            <div className="space-y-6">
              {form.wastewaterProcesses.map((process, index) => (
                <div key={index} className="border border-slate-200 rounded-lg p-4 bg-blue-50/30">
                  <div className="flex justify-between items-center mb-4">
                    <h5 className="text-sm font-semibold text-slate-700">Công trình {index + 1}</h5>
                    <button
                      onClick={() => removeWastewaterProcess(index)}
                      className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>

                  {/* Treatment Type Selection */}
                  <div className="mb-4">
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Loại công trình xử lý</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {TREATMENT_TYPE_OPTIONS.map((option) => (
                        <label
                          key={option.value}
                          className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border transition-all ${process.treatmentType === option.value
                            ? 'bg-blue-100 border-blue-500 text-blue-700'
                            : 'bg-white border-slate-200 hover:border-blue-300'
                            }`}
                        >
                          <input
                            type="radio"
                            name={`treatmentType-${index}`}
                            checked={process.treatmentType === option.value}
                            onChange={() => updateWastewaterProcess(index, 'treatmentType', option.value)}
                            className="text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-xs font-medium">{option.label}</span>
                        </label>
                      ))}
                    </div>

                    {/* Custom input when "Khác" is selected */}
                    {process.treatmentType === 'OTHER' && (
                      <div className="mt-2">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                          placeholder="Nhập loại công trình xử lý..."
                          value={process.customTreatmentType || ''}
                          onChange={(e) => updateWastewaterProcess(index, 'customTreatmentType', e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Image Upload */}
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">Sơ đồ quy trình xử lý</label>
                      <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 flex flex-col items-center justify-center bg-white hover:bg-slate-50 cursor-pointer relative h-48 transition-colors">
                        {uploadingIndex?.type === 'wastewater' && uploadingIndex?.index === index ? (
                          <div className="text-center text-slate-600">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-2"></div>
                            <p className="text-xs font-medium">Đang upload...</p>
                          </div>
                        ) : process.imageUrl || process.image ? (
                          <img
                            src={process.image ? URL.createObjectURL(process.image) : (process.imageUrl?.startsWith('http') ? process.imageUrl : `http://localhost:3000${process.imageUrl}`)}
                            className="h-full object-contain"
                            alt={`Treatment process ${index + 1}`}
                          />
                        ) : (
                          <div className="text-center text-slate-400">
                            <ImageIcon className="mx-auto mb-2" size={32} strokeWidth={1.5} />
                            <p className="text-xs font-medium">Nhấn để tải ảnh</p>
                            <p className="text-xs mt-1">PNG, JPG (tối đa 5MB)</p>
                          </div>
                        )}
                        <input
                          type="file"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) => handleWastewaterImageUpload(index, e)}
                          accept="image/*"
                          disabled={uploadingIndex !== null}
                        />
                      </div>
                      {(process.imageUrl || process.image) && uploadingIndex?.index !== index && (
                        <button
                          onClick={() => updateWastewaterProcess(index, 'image', null)}
                          className="mt-2 text-xs text-red-600 hover:underline"
                        >
                          Xóa ảnh
                        </button>
                      )}
                    </div>

                    {/* Description */}
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">Thuyết minh quy trình xử lý</label>
                      <textarea
                        className="w-full h-48 p-3 border border-slate-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none resize-none shadow-sm"
                        placeholder="Mô tả công nghệ xử lý, công suất, hiệu quả..."
                        value={process.description}
                        onChange={(e) => updateWastewaterProcess(index, 'description', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionCard>

      {/* 3. RANH GIỚI */}
      <SectionCard title="3. Ranh giới địa lý" icon={Scale}>
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">3.1 Ranh giới địa lý của cơ sở</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <InputField label="Phía Đông giáp" required value={form.boundaryEast} onChange={(e: any) => onChange("boundaryEast", e.target.value)} />
            <InputField label="Phía Tây giáp" required value={form.boundaryWest} onChange={(e: any) => onChange("boundaryWest", e.target.value)} />
            <InputField label="Phía Nam giáp" required value={form.boundarySouth} onChange={(e: any) => onChange("boundarySouth", e.target.value)} />
            <InputField label="Phía Bắc giáp" required value={form.boundaryNorth} onChange={(e: any) => onChange("boundaryNorth", e.target.value)} />
          </div>
        </div>

        {/* 3.2 Hạ tầng */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <label className="text-sm font-semibold text-slate-700">3.2 Bảng hạng mục công trình</label>
            <button type="button" onClick={() => onAddRow('infrastructureList', { name: "", area: "" })} className="text-emerald-600 text-xs font-bold hover:underline flex items-center gap-1">
              <Plus size={14} /> Thêm hạng mục
            </button>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 font-semibold text-slate-600">
                <tr><th className="p-2 w-10">STT</th><th className="p-2">Hạng mục</th><th className="p-2">Diện tích (m2)</th><th className="p-2 w-10"></th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.infrastructureList.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-2 text-center">{idx + 1}</td>
                    <td className="p-2"><input className="w-full bg-transparent outline-none border border-slate-200 rounded px-2 py-1 text-black" placeholder="Tên hạng mục..." value={item.name} onChange={(e) => onDeepChange('infrastructureList', idx, 'name', e.target.value)} /></td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        className="w-full bg-transparent outline-none border text-black border-slate-200 rounded px-2 py-1"
                        placeholder="0"
                        value={item.area ?? ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          const onlyDigits = v.replace(/\D/g, "");
                          onDeepChange("infrastructureList", idx, "area", onlyDigits);
                        }}
                      />
                    </td>                    <td className="p-2"><button onClick={() => onRemoveRow('infrastructureList', idx)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>

      {/* 4. QUY MÔ */}
      <SectionCard title="4. Quy Mô" icon={Scale}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <InputField type="number" label="Diện tích cơ sở thực hiện (m²)" required value={form.landArea} onChange={(e: any) => onChange("landArea", e.target.value)} placeholder="VD: 5000" />
          <InputField type="number" label="Công suất thiết kế" required value={form.designCapacity} onChange={(e: any) => onChange("designCapacity", e.target.value)} />
          <InputField type="number" label="Tổng vốn điều lệ ban đầu (VNĐ)" required value={form.initialCapital} onChange={(e: any) => onChange("initialCapital", e.target.value)} />
          <InputField type="number" label="Số lượng lao động" required value={form.workerCount} onChange={(e: any) => onChange("workerCount", e.target.value)} />
          <div className="md:col-span-2"><InputField label="Vị trí thực hiện dự án" required value={form.projectLocation} onChange={(e: any) => onChange("projectLocation", e.target.value)} /></div>
        </div>

        {/* Thông tin thời gian làm việc */}
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">4.1 Thông tin thời gian làm việc</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InputField
              type="number"
              label="Số giờ làm việc/ca"
              required
              value={form.workHoursPerShift}
              onChange={(e: any) => onChange("workHoursPerShift", e.target.value)}
              placeholder="VD: 8"
            />
            <InputField
              type="number"
              label="Số ca/ngày"
              required
              value={form.shiftsPerDay}
              onChange={(e: any) => onChange("shiftsPerDay", e.target.value)}
              placeholder="VD: 3"
            />
            <InputField
              type="number"
              label="Số ngày hoạt động/tháng"
              required
              value={form.workingDaysPerMonth}
              onChange={(e: any) => onChange("workingDaysPerMonth", e.target.value)}
              placeholder="VD: 26"
            />
          </div>
        </div>

        {/* Sơ đồ tổ chức */}
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">4.2 Sơ đồ tổ chức</h4>
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 cursor-pointer relative h-64 transition-colors">
            {uploadingIndex?.type === 'orgChart' ? (
              <div className="text-center text-slate-600">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-3"></div>
                <p className="text-sm font-medium">Đang upload sơ đồ tổ chức...</p>
              </div>
            ) : form.orgChartImageUrl || form.orgChartImage ? (
              <img
                src={form.orgChartImage ? URL.createObjectURL(form.orgChartImage) : (form.orgChartImageUrl?.startsWith('http') ? form.orgChartImageUrl : `http://localhost:3000${form.orgChartImageUrl}`)}
                className="h-full object-contain"
                alt="Org chart"
              />
            ) : (
              <div className="text-center text-slate-400">
                <Upload className="mx-auto mb-3" size={48} strokeWidth={1.5} />
                <p className="text-sm font-medium">Nhấn để tải sơ đồ tổ chức</p>
                <p className="text-xs mt-1">PNG, JPG, JPEG (tối đa 5MB)</p>
              </div>
            )}
            <input
              type="file"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleOrgChartUpload}
              accept="image/*"
              disabled={uploadingIndex !== null}
            />
          </div>
          {(form.orgChartImageUrl || form.orgChartImage) && uploadingIndex?.type !== 'orgChart' && (
            <button
              onClick={() => {
                onChange('orgChartImage', null);
                onChange('orgChartImageUrl', undefined);
              }}
              className="mt-2 text-xs text-red-600 hover:underline"
            >
              Xóa sơ đồ
            </button>
          )}
        </div>

        {/* 4.3 Sản phẩm/Sản lượng */}
        <div className="mb-6 mt-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase mb-1 tracking-wide">4.3 Sản phẩm/Sản lượng</h4>
              <p className="text-xs text-slate-500">Danh sách các sản phẩm và sản lượng của cơ sở trong kỳ báo cáo</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const newItem: ProductOutputItem = {
                  sortOrder: form.productOutputs.length + 1,
                  productName: '',
                  unit: 'tấn/năm',
                  outputAmount: ''
                };
                onChange('productOutputs', [...form.productOutputs, newItem]);
              }}
              className="px-4 py-2 bg-emerald-600 text-xs font-bold rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm whitespace-nowrap"
            >
              <Plus size={16} /> Thêm sản phẩm
            </button>
          </div>

          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 font-bold text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3 w-16 text-center">STT</th>
                  <th className="p-3">Sản phẩm</th>
                  <th className="p-3 w-40">Đơn vị tính</th>
                  <th className="p-3 w-40 text-right">Sản lượng</th>
                  <th className="p-3 w-12 text-center">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.productOutputs.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 text-center font-semibold text-slate-600">{idx + 1}</td>
                    <td className="p-3">
                      <input
                        className="w-full border border-slate-300 text-black rounded px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 shadow-sm"
                        placeholder="Tên sản phẩm..."
                        value={item.productName}
                        onChange={(e) => {
                          const updated = [...form.productOutputs];
                          updated[idx] = { ...updated[idx], productName: e.target.value };
                          onChange('productOutputs', updated);
                        }}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        className="w-full border border-slate-300 text-black rounded px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 shadow-sm"
                        placeholder="tấn/năm"
                        value={item.unit}
                        onChange={(e) => {
                          const updated = [...form.productOutputs];
                          updated[idx] = { ...updated[idx], unit: e.target.value };
                          onChange('productOutputs', updated);
                        }}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        className="w-full border border-slate-300 rounded text-black px-2 py-1.5 text-xs text-right focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 shadow-sm"
                        placeholder="0"
                        value={item.outputAmount}
                        onChange={(e) => {
                          const updated = [...form.productOutputs];
                          updated[idx] = { ...updated[idx], outputAmount: e.target.value };
                          onChange('productOutputs', updated);
                        }}
                      />
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          const updated = form.productOutputs.filter((_, i) => i !== idx);
                          onChange('productOutputs', updated);
                        }}
                        className="text-slate-400 hover:text-red-600 transition-colors inline-flex items-center justify-center"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {form.productOutputs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400 italic">
                      Chưa có sản phẩm. Nhấn "Thêm sản phẩm" để thêm mới.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4.4 Bể hấp thụ KNK */}
        <div className="mb-6 mt-8">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 border border-green-200 rounded-lg text-green-600">
                <Leaf size={18} strokeWidth={2.5} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 uppercase mb-1 tracking-wide">4.4 Bể hấp thụ khí nhà kính</h4>
                <p className="text-xs text-slate-500">Các bể hấp thụ CO₂ trong phạm vi hoạt động của cơ sở (Công thức: Hấp thụ = Diện tích × Hệ số hấp thụ)</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const newItem: CarbonSinkItem = {
                  areaHa: '',
                  absorptionFactor: 2.0,
                  isDisplayed: true,
                  sinkType: ""
                };
                onChange('carbonSinks', [...form.carbonSinks, newItem]);
              }}
              className="px-4 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 flex items-center gap-1.5 shadow-sm whitespace-nowrap"
            >
              <Plus size={16} /> Thêm bể hấp thụ
            </button>
          </div>

          <div className="overflow-x-auto border rounded-lg border-green-200">
            <table className="w-full text-xs text-left">
              <thead className="bg-green-50 font-bold text-slate-700 border-b border-green-200">
                <tr>
                  <th className="p-3 w-16 text-center">STT</th>
                  <th className="p-3 w-32 text-right">Diện tích (ha)</th>
                  <th className="p-3 w-32 text-right">Hệ số hấp thụ</th>
                  <th className="p-3 w-40 text-right">Hấp thụ (tCO₂/năm)</th>
                  <th className="p-3 w-32 text-center">Hiển thị báo cáo</th>
                  <th className="p-3 w-12 text-center">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-100">
                {form.carbonSinks.map((item, idx) => {
                  const absorptionValue = item.areaHa && item.absorptionFactor
                    ? (parseFloat(item.areaHa) * item.absorptionFactor).toFixed(2)
                    : '-';

                  return (
                    <tr key={idx} className="hover:bg-green-50/50">
                      <td className="p-3 text-center font-semibold text-slate-600">{idx + 1}</td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          className="w-full border border-slate-300 text-black rounded px-2 py-1.5 text-xs text-right focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/20 shadow-sm"
                          placeholder="0.00"
                          value={item.areaHa}
                          onChange={(e) => {
                            const updated = [...form.carbonSinks];
                            updated[idx] = { ...updated[idx], areaHa: e.target.value };
                            onChange('carbonSinks', updated);
                          }}
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          className="w-full border border-slate-300 text-black rounded px-2 py-1.5 text-xs text-right focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/20 shadow-sm"
                          placeholder="2.0"
                          value={item.absorptionFactor}
                          onChange={(e) => {
                            const updated = [...form.carbonSinks];
                            updated[idx] = { ...updated[idx], absorptionFactor: parseFloat(e.target.value) || 2.0 };
                            onChange('carbonSinks', updated);
                          }}
                        />
                      </td>
                      <td className="p-3 text-right font-semibold text-green-700">
                        {absorptionValue}
                      </td>
                      <td className="p-3 text-center">
                        <label className="inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isDisplayed}
                            onChange={(e) => {
                              const updated = [...form.carbonSinks];
                              updated[idx] = { ...updated[idx], isDisplayed: e.target.checked };
                              onChange('carbonSinks', updated);
                            }}
                            className="sr-only peer"
                          />
                          <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => {
                            const updated = form.carbonSinks.filter((_, i) => i !== idx);
                            onChange('carbonSinks', updated);
                          }}
                          className="text-slate-400 hover:text-red-600 transition-colors inline-flex items-center justify-center"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {form.carbonSinks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      Chưa có bể hấp thụ. Nhấn "Thêm bể hấp thụ" để thêm mới.
                    </td>
                  </tr>
                )}
                {form.carbonSinks.length > 0 && (
                  <tr className="bg-green-100/50 font-bold">
                    <td colSpan={3} className="p-3 text-right text-slate-700">Tổng hấp thụ:</td>
                    <td className="p-3 text-right text-green-700 text-sm">
                      {form.carbonSinks
                        .filter(s => s.areaHa && s.absorptionFactor)
                        .reduce((sum, s) => sum + parseFloat(s.areaHa || '0') * (s.absorptionFactor || 2.0), 0)
                        .toFixed(2)} tCO₂/năm
                    </td>
                    <td colSpan={2}></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Ranh giới tổ chức <span className="text-red-600">*</span></label>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                <input type="radio" name="method" checked={form.boundaryMethod === 'OPERATIONAL_CONTROL'} onChange={() => onChange('boundaryMethod', 'OPERATIONAL_CONTROL')} className="text-emerald-600 focus:ring-emerald-500" />
                <span className="text-sm text-black">Kiểm soát vận hành</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                <input type="radio" name="method" checked={form.boundaryMethod === 'FINANCIAL_CONTROL'} onChange={() => onChange('boundaryMethod', 'FINANCIAL_CONTROL')} className="text-emerald-600 focus:ring-emerald-500" />
                <span className="text-sm text-black">Kiểm soát tài chính</span>
              </label>
            </div>
          </div>
        </div>

        {/* Phạm vi nhận diện nguồn phát thải */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase mb-1 tracking-wide">Phạm vi nhận diện nguồn phát thải khí nhà kính</h4>
              <p className="text-xs text-slate-500">Bảng này giúp nhận diện các nguồn phát thải khí nhà kính trong phạm vi hoạt động của cơ sở</p>
            </div>
            <button
              type="button"
              onClick={() => onAddRow('emissionSources', { scope: 'scope1', category: '', source: '', activity: '', ghg: '' })}
              className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm whitespace-nowrap"
            >
              <Plus size={16} /> Thêm nguồn
            </button>
          </div>

          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-xs text-left min-w-[1000px]">
              <thead className="bg-slate-50 font-bold text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3 w-32">Phạm vi</th>
                  <th className="p-3 w-32">Nguồn phát thải</th>
                  <th className="p-3 w-32">Loại nhiên liệu</th>
                  <th className="p-3 flex-1">Hoạt động/Thiết bị</th>
                  <th className="p-3 w-40">GHG phát sinh</th>
                  <th className="p-3 w-12 text-center">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.emissionSources.map((item, idx) => {
                  const scopeConfig = EMISSION_SOURCE_CONFIG[item.scope];
                  const categories = scopeConfig?.categories || {};
                  const categoryConfig = item.category ? (categories as any)[item.category] : null;
                  const sources = categoryConfig?.sources || [];
                  const hasSourceName = categoryConfig?.hasSourceName || false;

                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3 w-24">
                        <select
                          className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs text-black focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white shadow-sm"
                          value={item.scope}
                          onChange={(e) => {
                            const newScope = e.target.value as 'scope1' | 'scope2' | 'scope3';
                            const newItems = [...form.emissionSources];
                            newItems[idx] = { ...newItems[idx], scope: newScope, category: '', source: '', ghg: '' };
                            onChange('emissionSources', newItems);
                          }}
                        >
                          <option value="scope1">Phạm vi 1</option>
                          <option value="scope2">Phạm vi 2</option>
                          <option value="scope3">Phạm vi 3</option>
                        </select>
                      </td>
                      <td className="p-3 w-32">
                        <select
                          className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs text-black focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white shadow-sm"
                          value={item.category}
                          onChange={(e) => {
                            const newCategory = e.target.value;
                            const newCategoryConfig = (categories as any)[newCategory];
                            const newItems = [...form.emissionSources];

                            // For scope1 & scope2: auto-set GHG from first source
                            // For scope3: user must select GHG manually
                            if (item.scope !== 'scope3' && !newCategoryConfig?.hasSourceName && newCategoryConfig?.sources[0]) {
                              newItems[idx] = {
                                ...newItems[idx],
                                category: newCategory,
                                source: '',
                                ghg: newCategoryConfig.sources[0].ghg
                              };
                            } else {
                              newItems[idx] = { ...newItems[idx], category: newCategory, source: '', ghg: '' };
                            }
                            onChange('emissionSources', newItems);
                          }}
                        >
                          <option value="">-- Chọn loại --</option>
                          {Object.entries(categories).map(([key, cat]: [string, any]) => (
                            <option key={key} value={key}>{cat.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 w-32">
                        {hasSourceName ? (
                          <select
                            className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs text-black focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white shadow-sm"
                            value={item.source}
                            onChange={(e) => {
                              const selectedSource = sources.find((s: any) => s.value === e.target.value);
                              const newItems = [...form.emissionSources];

                              // For scope1 & scope2: auto-set GHG from selected source
                              // For scope3: reset GHG, user must select manually
                              const ghgValue = item.scope !== 'scope3' ? (selectedSource?.ghg || '') : '';

                              newItems[idx] = {
                                ...newItems[idx],
                                source: e.target.value,
                                ghg: ghgValue
                              };
                              onChange('emissionSources', newItems);
                            }}
                            disabled={!item.category}
                          >
                            <option value="">-- Chọn --</option>
                            {sources.map((src: any) => (
                              <option key={src.value} value={src.value}>{src.label}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs text-black focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 shadow-sm"
                            placeholder="Nhập loại (nếu có)..."
                            value={item.source}
                            onChange={(e) => onDeepChange('emissionSources', idx, 'source', e.target.value)}
                          />
                        )}
                      </td>
                      <td className="p-3 flex-1">
                        <input
                          className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs text-black focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 shadow-sm"
                          placeholder="Nhập hoạt động/thiết bị..."
                          value={item.activity}
                          onChange={(e) => onDeepChange('emissionSources', idx, 'activity', e.target.value)}
                        />
                      </td>
                      <td className="p-3 w-40">
                        {item.scope === 'scope3' ? (
                          <select
                            className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs text-black focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white shadow-sm"
                            value={item.ghg}
                            onChange={(e) => onDeepChange('emissionSources', idx, 'ghg', e.target.value)}
                            disabled={!item.source && hasSourceName}
                          >
                            <option value="">-- Chọn GHG --</option>
                            {sources.map((src: any) => (
                              <option key={src.value} value={src.ghg}>{src.ghg}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            disabled
                            className="w-full bg-slate-100 border border-slate-300 rounded px-2 py-1.5 text-xs text-center font-semibold text-slate-700"
                            value={item.ghg}
                          />
                        )}
                      </td>
                      <td className="p-3 w-12 text-center">
                        <button
                          onClick={() => onRemoveRow('emissionSources', idx)}
                          className="text-slate-400 hover:text-red-600 transition-colors inline-flex items-center justify-center"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {form.emissionSources.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      Chưa có dữ liệu. Nhấn "Thêm nguồn" để bắt đầu nhận diện nguồn phát thải.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default GeneralInfoTab;
