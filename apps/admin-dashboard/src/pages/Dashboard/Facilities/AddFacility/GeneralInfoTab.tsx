import React, { ChangeEvent, useState } from 'react';
import {
  Building2,
  Scale,
  Factory,
  ImageIcon,
  Trash2,
  Plus,
  Upload,
  Leaf,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  FacilityFormData,
  ProductionProcessItem,
  WastewaterProcessItem,
  TreatmentType,
  ProductOutputItem,
  CarbonSinkItem,
} from './types';
import { EMISSION_SOURCE_CONFIG } from './emissionSourceConfig';
import { uploadProcessImage } from '../../../../services/facility.service';
import { API_BASE_URL } from '@/services/api';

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
  onDeepChange: (
    list: keyof FacilityFormData,
    index: number,
    field: string,
    value: any,
  ) => void;
  onAddRow: (list: keyof FacilityFormData, template: any) => void;
  onRemoveRow: (list: keyof FacilityFormData, index: number) => void;

  isEditingReport?: boolean;
  errors?: Record<string, string>;
  provinces?: any[];
  districts?: any[];
  onBlur?: (field: keyof FacilityFormData) => void;
}

const ActionButton: React.FC<{
  onClick: () => void;
  icon: any;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
}> = ({ onClick, icon: Icon, label, variant = 'primary' }) => {
  const styles = {
    primary:
      'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200',
    secondary:
      'bg-slate-100 hover:bg-slate-200 text-slate-700 shadow-slate-200',
    danger: 'bg-rose-50 hover:bg-rose-100 text-rose-600 shadow-rose-100',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95 whitespace-nowrap ${styles[variant]}`}
    >
      <Icon size={16} />
      {label}
    </button>
  );
};

const SectionCard: React.FC<{
  title: string;
  subtitle?: string;
  icon: any;
  children: React.ReactNode;
}> = ({ title, subtitle, icon: Icon, children }) => (
  <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 overflow-hidden mb-8 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] group">
    <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50/80 to-white flex flex-col justify-center relative">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 rounded-r-full transform scale-y-75 group-hover:scale-y-100 transition-transform duration-300"></div>
      <div className="flex items-center gap-4">
        <div className="p-2.5 bg-emerald-50 border border-emerald-100/50 rounded-xl shadow-sm text-emerald-600 group-hover:bg-emerald-100 transition-colors">
          <Icon size={22} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] font-medium text-slate-400 mt-1 uppercase tracking-wider">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="p-8">{children}</div>
  </div>
);

const InputField: React.FC<any> = ({
  label,
  required = false,
  className = '',
  error,
  ...props
}) => (
  <div className={`w-full group/field ${className}`}>
    {label && (
      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider transition-colors group-focus-within/field:text-emerald-600">
        {label}
        {required && <span className="text-rose-500 ml-1.5">*</span>}
      </label>
    )}
    <div className="relative group">
      <input
        className={`w-full px-4 py-2.5 bg-slate-50/50 border rounded-xl text-sm text-slate-700 shadow-sm placeholder-slate-300 focus:outline-none focus:ring-4 transition-all duration-200 disabled:bg-slate-100 disabled:cursor-not-allowed ${
          error
            ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
            : 'border-slate-200 bg-white focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
        }`}
        {...props}
      />
    </div>
    {error && (
      <div className="flex items-center gap-1.5 mt-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
        <div className="w-1 h-1 rounded-full bg-rose-500"></div>
        <p className="text-rose-500 text-[11px] font-semibold tracking-tight error-boundary">
          {error}
        </p>
      </div>
    )}
  </div>
);

const GeneralInfoTab: React.FC<GeneralInfoTabProps> = ({
  form,
  onChange,
  onDeepChange,
  onAddRow,
  onRemoveRow,
  isEditingReport = false,
  errors = {},
  provinces = [],
  districts = [],
  onBlur,
}) => {
  const [uploadingIndex, setUploadingIndex] = useState<{
    type: 'production' | 'wastewater' | 'orgChart';
    index?: number;
  } | null>(null);

  // Export validation function through window for parent to use

  // Handle production process image upload
  const handleProductionImageUpload = async (
    index: number,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onDeepChange('productionProcesses', index, 'image', file);

      // Upload immediately
      setUploadingIndex({ type: 'production', index });
      try {
        const result = await uploadProcessImage(file);
        const updatedProcesses = [...form.productionProcesses];
        updatedProcesses[index] = {
          ...updatedProcesses[index],
          imageUrl: result.url,
        };
        onChange('productionProcesses', updatedProcesses);
      } catch (error) {
        console.error('Failed to upload image:', error);
        toast.error('Lỗi tải ảnh', {
          description: 'Không thể tải ảnh lên hệ thống. Vui lòng thử lại.',
          className: 'rounded-3xl border-0 shadow-2xl p-6 bg-white',
          icon: <AlertCircle className="text-rose-500" size={18} />,
        });
      } finally {
        setUploadingIndex(null);
      }
    }
  };

  // Handle wastewater process image upload
  const handleWastewaterImageUpload = async (
    index: number,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onDeepChange('wastewaterProcesses', index, 'image', file);

      // Upload immediately
      setUploadingIndex({ type: 'wastewater', index });
      try {
        const result = await uploadProcessImage(file);
        const updatedProcesses = [...form.wastewaterProcesses];
        updatedProcesses[index] = {
          ...updatedProcesses[index],
          imageUrl: result.url,
        };
        onChange('wastewaterProcesses', updatedProcesses);
      } catch (error) {
        console.error('Failed to upload wastewater image:', error);
        toast.error('Lỗi tải ảnh', {
          description: 'Không thể tải ảnh hệ thống xử lý. Vui lòng thử lại.',
          className: 'rounded-3xl border-0 shadow-2xl p-6 bg-white',
          icon: <AlertCircle className="text-rose-500" size={18} />,
        });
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
        toast.error('Lỗi tải ảnh', {
          description: 'Không thể tải ảnh sơ đồ tổ chức. Vui lòng thử lại.',
          className: 'rounded-3xl border-0 shadow-2xl p-6 bg-white',
          icon: <AlertCircle className="text-rose-500" size={18} />,
        });
      } finally {
        setUploadingIndex(null);
      }
    }
  };

  // Add new production process
  const addProductionProcess = () => {
    const newProcess: ProductionProcessItem = {
      image: null,
      description: '',
    };
    onChange('productionProcesses', [...form.productionProcesses, newProcess]);
  };

  // Remove production process
  const removeProductionProcess = (index: number) => {
    const newProcesses = form.productionProcesses.filter(
      (_, idx) => idx !== index,
    );
    onChange('productionProcesses', newProcesses);
  };

  // Add new wastewater process
  const addWastewaterProcess = () => {
    const newProcess: WastewaterProcessItem = {
      treatmentType: 'WASTEWATER',
      hasTreatment: true,
      image: null,
      description: '',
    };
    onChange('wastewaterProcesses', [...form.wastewaterProcesses, newProcess]);
  };

  // Remove wastewater process
  const removeWastewaterProcess = (index: number) => {
    const newProcesses = form.wastewaterProcesses.filter(
      (_, idx) => idx !== index,
    );
    onChange('wastewaterProcesses', newProcesses);
  };

  // Update wastewater process field
  const updateWastewaterProcess = (
    index: number,
    field: keyof WastewaterProcessItem,
    value: any,
  ) => {
    const newProcesses = [...form.wastewaterProcesses];
    newProcesses[index] = { ...newProcesses[index], [field]: value };
    onChange('wastewaterProcesses', newProcesses);
  };

  return (
    <div>
      {/* 0. CHỌN CƠ SỞ & NĂM BÁO CÁO */}
      <SectionCard
        title="0. Chọn Cơ sở & Năm Báo cáo"
        icon={Building2}
        subtitle="Chọn cơ sở hiện có hoặc tạo mới, và chỉ định năm kiểm kê"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
          {/* Facility Selection */}
          <div className="w-full">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Cơ sở
              {isEditingReport && (
                <span className="text-xs text-slate-500 ml-2">
                  (Không cho phép thay đổi)
                </span>
              )}
            </label>
            <select
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-black shadow-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:bg-slate-100 disabled:cursor-not-allowed"
              value={form.selectedFacilityId || ''}
              disabled={!!form.selectedFacilityId || isEditingReport} // Disable if facilityId from URL or editing report
              onChange={(e) => {
                const facilityId = e.target.value;
                onChange('selectedFacilityId', facilityId || undefined);
              }}
              onBlur={() => onBlur?.('selectedFacilityId')}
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
                ℹ️{' '}
                {isEditingReport
                  ? 'Cơ sở này được khóa khi chỉnh sửa báo cáo'
                  : 'Thêm báo cáo mới cho cơ sở đã chọn'}
              </p>
            )}
          </div>

          {/* Report Year */}
          <div className="w-full">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Năm Báo cáo
            </label>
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
              onBlur={() => onBlur?.('reportYear')}
            >
              {[...Array(5)].map((_, i) => {
                const year = new Date().getFullYear() - i;
                return (
                  <option key={year} value={year}>
                    {year}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Report Period */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="w-full">
            <InputField
              type="date"
              label="Ngày bắt đầu kỳ kiểm kê"
              value={form.reportPeriodStart}
              max={form.reportPeriodEnd || undefined}
              onChange={(e: any) =>
                onChange('reportPeriodStart', e.target.value)
              }
              onBlur={() => onBlur?.('reportPeriodStart')}
              error={errors.reportPeriodStart}
            />
          </div>

          <div className="w-full">
            <InputField
              type="date"
              label="Ngày kết thúc kỳ kiểm kê"
              value={form.reportPeriodEnd}
              min={form.reportPeriodStart || undefined}
              onChange={(e: any) => onChange('reportPeriodEnd', e.target.value)}
              onBlur={() => onBlur?.('reportPeriodEnd')}
              error={errors.reportPeriodEnd}
            />
          </div>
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

        {/* Quick Date Selection */}
        <div className="flex flex-wrap gap-2 mb-4 mt-2">
          <button
            type="button"
            onClick={() => {
              onChange('reportPeriodStart', `${form.reportYear}-01-01`);
              onChange('reportPeriodEnd', `${form.reportYear}-03-31`);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Qúy 1
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('reportPeriodStart', `${form.reportYear}-04-01`);
              onChange('reportPeriodEnd', `${form.reportYear}-06-30`);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Qúy 2
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('reportPeriodStart', `${form.reportYear}-07-01`);
              onChange('reportPeriodEnd', `${form.reportYear}-09-30`);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Qúy 3
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('reportPeriodStart', `${form.reportYear}-10-01`);
              onChange('reportPeriodEnd', `${form.reportYear}-12-31`);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Qúy 4
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('reportPeriodStart', `${form.reportYear}-01-01`);
              onChange('reportPeriodEnd', `${form.reportYear}-06-30`);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            6 tháng đầu năm
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('reportPeriodStart', `${form.reportYear}-07-01`);
              onChange('reportPeriodEnd', `${form.reportYear}-12-31`);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            6 tháng cuối năm
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('reportPeriodStart', `${form.reportYear}-01-01`);
              onChange('reportPeriodEnd', `${form.reportYear}-12-31`);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Cả năm
          </button>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Mô tả Báo cáo
          </label>
          <textarea
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-black shadow-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
            rows={3}
            value={form.reportDescription}
            onChange={(e) => onChange('reportDescription', e.target.value)}
            onBlur={() => onBlur?.('reportDescription')}
            placeholder="Mô tả ngắn gọn về báo cáo kiểm kê này..."
          />
        </div>
      </SectionCard>

      {/* 1. THÔNG TIN CƠ SỞ */}
      <SectionCard title="1. Thông tin chung & Pháp lý" icon={Building2}>
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">
            1.1 Thông tin Cơ sở
            {isEditingReport && (
              <span className="text-xs text-slate-500 ml-2 font-normal">
                (Chỉ xem, không chỉnh sửa)
              </span>
            )}
          </h4>
          {isEditingReport && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-900">
                ℹ️ Khi chỉnh sửa báo cáo, thông tin cơ sở được khóa để tránh
                thay đổi nhầm. Để cập nhật cơ sở, vui lòng quay lại danh sách và
                bấm "Chỉnh sửa Cơ sở".
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label="Tên cơ sở"
              required
              value={form.facilityName}
              onChange={(e: any) => onChange('facilityName', e.target.value)}
              onBlur={() => onBlur?.('facilityName')}
              placeholder="Nhập tên cơ sở..."
              error={errors.facilityName}
            />
            <InputField
              type="text"
              label="Công suất"
              required
              value={form.capacity}
              onChange={(e: any) => {
                onChange('capacity', e.target.value);
              }}
              onBlur={() => onBlur?.('capacity')}
              min={0}
              placeholder="VD: 1000"
              error={errors.capacity}
            />
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Tỉnh/Thành phố <span className="text-red-600">*</span>
                </label>
                <select
                  className={`w-full px-3 py-2 bg-white border rounded-lg text-sm text-black shadow-sm focus:outline-none focus:ring-2 transition-all ${errors.provinceCode ? 'border-red-500 bg-red-50' : 'border-slate-300 focus:border-emerald-500'}`}
                  value={form.provinceCode || ''}
                  onChange={(e) => {
                    onChange('provinceCode', e.target.value);
                    onChange('districtCode', ''); // Reset district
                  }}
                  onBlur={() => onBlur?.('provinceCode')}
                >
                  <option value="">-- Chọn Tỉnh/Thành --</option>
                  {provinces.map((p: any) => (
                    <option key={p.code} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
                {errors.provinceCode && (
                  <p className="text-red-500 text-xs mt-1 error-boundary">
                    {errors.provinceCode}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Quận/Huyện <span className="text-red-600">*</span>
                </label>
                <select
                  className={`w-full px-3 py-2 bg-white border rounded-lg text-sm text-black shadow-sm focus:outline-none focus:ring-2 transition-all ${errors.districtCode ? 'border-red-500 bg-red-50' : 'border-slate-300 focus:border-emerald-500'}`}
                  value={form.districtCode || ''}
                  disabled={!form.provinceCode}
                  onChange={(e) => onChange('districtCode', e.target.value)}
                  onBlur={() => onBlur?.('districtCode')}
                >
                  <option value="">-- Chọn Quận/Huyện --</option>
                  {districts.map((d: any) => (
                    <option key={d.code} value={d.code}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {errors.districtCode && (
                  <p className="text-red-500 text-xs mt-1 error-boundary">
                    {errors.districtCode}
                  </p>
                )}
              </div>
              <div>
                <InputField
                  label="Địa chỉ chi tiết (Số nhà, đường...)"
                  required
                  value={form.address}
                  onChange={(e: any) => onChange('address', e.target.value)}
                  onBlur={() => onBlur?.('address')}
                  error={errors.address}
                />
              </div>
            </div>

            <InputField
              label="Giấy phép kinh doanh"
              required
              value={form.businessLicense}
              onChange={(e: any) => onChange('businessLicense', e.target.value)}
              onBlur={() => onBlur?.('businessLicense')}
              error={errors.businessLicense}
            />
          </div>
        </div>

        {/* 1.2 Đại diện pháp luật */}
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">
            1.2 Đại diện pháp luật
            {isEditingReport && (
              <span className="text-xs text-slate-500 ml-2 font-normal">
                (Chỉ xem, không chỉnh sửa)
              </span>
            )}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InputField
              label="Họ và tên"
              required
              value={form.repName}
              onChange={(e: any) => onChange('repName', e.target.value)}
              onBlur={() => onBlur?.('repName')}
              error={errors.repName}
            />
            <InputField
              type="date"
              label="Ngày sinh"
              required
              value={form.repDob}
              onChange={(e: any) => onChange('repDob', e.target.value)}
              onBlur={() => onBlur?.('repDob')}
              error={errors.repDob}
            />
            <InputField
              label="Quốc tịch"
              required
              disabled={isEditingReport}
              value={form.repNationality}
              onChange={(e: any) => onChange('repNationality', e.target.value)}
              onBlur={() => onBlur?.('repNationality')}
              error={errors.repNationality}
            />
            {/* REMOVED CCCD/CMND Input */}
            <InputField
              label="Số điện thoại"
              required
              value={form.repPhone}
              onChange={(e: any) => onChange('repPhone', e.target.value)}
              onBlur={() => onBlur?.('repPhone')}
              error={errors.repPhone}
            />
            {/* REMOVED Email Input */}
            <InputField
              label="Chức danh"
              required
              value={form.repTitle}
              onChange={(e: any) => onChange('repTitle', e.target.value)}
              onBlur={() => onBlur?.('repTitle')}
              error={errors.repTitle}
            />
            <div className="md:col-span-2">
              <InputField
                label="Địa chỉ liên lạc"
                required
                value={form.repContactAddress}
                onChange={(e: any) =>
                  onChange('repContactAddress', e.target.value)
                }
                onBlur={() => onBlur?.('repContactAddress')}
                error={errors.repContactAddress}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 2. DANH MỤC THIẾT BỊ */}
      <SectionCard
        title="2. Danh mục thiết bị"
        subtitle="Thông tin về thiết bị, quy trình sản xuất và công nghệ"
        icon={Factory}
      >
        {/* 2.1 Danh sách thiết bị */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase">
              2.1 Danh mục máy móc thiết bị
            </h4>
            <button
              type="button"
              onClick={() =>
                onAddRow('machineList', {
                  name: '',
                  capacity: '',
                  brand: '',
                  fuelType: '',
                  quantity: '',
                })
              }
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
                  <th className="p-3">
                    Tên thiết bị <span className="text-red-600 ml-1">*</span>
                  </th>
                  <th className="p-3">
                    Công suất <span className="text-red-600 ml-1">*</span>
                  </th>
                  <th className="p-3">Nhãn hiệu</th>
                  <th className="p-3">
                    Loại nhiên liệu <span className="text-red-600 ml-1">*</span>
                  </th>
                  <th className="p-3 w-24">
                    Số lượng <span className="text-red-600 ml-1">*</span>
                  </th>
                  <th className="p-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.machineList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 text-center font-medium text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="p-3">
                      <input
                        id={`machineList.${idx}.name`}
                        className={`w-full border rounded px-2 py-1.5 focus:outline-none focus:ring-1 transition-all ${
                          errors[`machineList.${idx}.name`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                        placeholder="Tên thiết bị..."
                        value={item.name}
                        onChange={(e) =>
                          onDeepChange(
                            'machineList',
                            idx,
                            'name',
                            e.target.value,
                          )
                        }
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        id={`machineList.${idx}.capacity`}
                        className={`w-full border rounded px-2 py-1.5 focus:outline-none focus:ring-1 transition-all ${
                          errors[`machineList.${idx}.capacity`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                        placeholder="VD: 50kW"
                        value={item.capacity}
                        onKeyDown={(e) => {
                          if (['e', 'E', '+', '-'].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => {
                          onDeepChange(
                            'machineList',
                            idx,
                            'capacity',
                            e.target.value,
                          );
                        }}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                        placeholder="Nhãn hiệu..."
                        value={item.brand}
                        onChange={(e) =>
                          onDeepChange(
                            'machineList',
                            idx,
                            'brand',
                            e.target.value,
                          )
                        }
                      />
                    </td>
                    <td className="p-3">
                      <select
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white"
                        value={item.fuelType}
                        onChange={(e) =>
                          onDeepChange(
                            'machineList',
                            idx,
                            'fuelType',
                            e.target.value,
                          )
                        }
                      >
                        <option value="">Chọn loại nhiên liệu</option>
                        <option value="Điện">Điện</option>
                        <option value="Dầu DO">Dầu DO</option>
                        <option value="Dầu FO">Dầu FO</option>
                        <option value="Xăng">Xăng</option>
                        <option value="Than đá">Than đá</option>
                        <option value="Khí đốt (LPG/CNG)">
                          Khí đốt (LPG/CNG)
                        </option>
                        <option value="Khác">Khác</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        id={`machineList.${idx}.quantity`}
                        className={`w-full border rounded px-2 py-1.5 text-center focus:outline-none focus:ring-1 transition-all ${
                          errors[`machineList.${idx}.quantity`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                        placeholder="1"
                        value={item.quantity}
                        onKeyDown={(e) => {
                          if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          // Allow empty or positive integers only
                          if (val === '' || /^\d+$/.test(val)) {
                            onDeepChange('machineList', idx, 'quantity', val);
                          }
                        }}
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
                    <td
                      colSpan={7}
                      className="p-8 text-center text-slate-400 italic"
                    >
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
              <h4 className="text-sm font-bold text-slate-900 uppercase">
                2.2 Quy trình sản xuất
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Có thể thêm nhiều quy trình sản xuất, mỗi quy trình bao gồm sơ
                đồ và thuyết minh
              </p>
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
              <p className="text-sm font-medium">
                Chưa có quy trình sản xuất nào
              </p>
              <p className="text-xs mt-1">Nhấn "Thêm quy trình" để bắt đầu</p>
            </div>
          ) : (
            <div className="space-y-6">
              {form.productionProcesses.map((process, index) => (
                <div
                  key={index}
                  className="border border-slate-200 rounded-lg p-4 bg-slate-50/50"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h5 className="text-sm font-semibold text-slate-700">
                      Quy trình {index + 1}
                    </h5>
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
                      <label className="text-sm font-medium text-slate-700 mb-2 block">
                        Sơ đồ quy trình{' '}
                        <span className="text-red-600 ml-1">*</span>
                      </label>
                      <div
                        id={`productionProcesses.${index}.image`}
                        className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center bg-white hover:bg-slate-50 cursor-pointer relative h-48 transition-colors ${
                          errors[`productionProcesses.${index}.image`]
                            ? 'border-red-500 bg-red-50'
                            : 'border-slate-300'
                        }`}
                      >
                        {uploadingIndex?.type === 'production' &&
                        uploadingIndex?.index === index ? (
                          <div className="text-center text-slate-600">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto mb-2"></div>
                            <p className="text-xs font-medium">
                              Đang upload...
                            </p>
                          </div>
                        ) : process.imageUrl || process.image ? (
                          <img
                            src={
                              process.image
                                ? URL.createObjectURL(process.image)
                                : process.imageUrl?.startsWith('http')
                                  ? process.imageUrl
                                  : `${API_BASE_URL}${process.imageUrl}`
                            }
                            className="h-full object-contain"
                            alt={`Production process ${index + 1}`}
                          />
                        ) : (
                          <div className="text-center text-slate-400">
                            <ImageIcon
                              className={`mx-auto mb-2 ${errors[`productionProcesses.${index}.image`] ? 'text-red-500' : ''}`}
                              size={32}
                              strokeWidth={1.5}
                            />
                            <p
                              className={`text-xs font-medium ${errors[`productionProcesses.${index}.image`] ? 'text-red-600' : ''}`}
                            >
                              Nhấn để tải ảnh
                            </p>
                            <p className="text-xs mt-1">
                              PNG, JPG (tối đa 5MB)
                            </p>
                          </div>
                        )}
                        <input
                          type="file"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) =>
                            handleProductionImageUpload(index, e)
                          }
                          accept="image/*"
                          disabled={uploadingIndex !== null}
                        />
                      </div>
                      {errors[`productionProcesses.${index}.image`] && (
                        <p className="text-red-500 text-xs mt-1 error-boundary">
                          {errors[`productionProcesses.${index}.image`]}
                        </p>
                      )}
                      {(process.imageUrl || process.image) &&
                        uploadingIndex?.index !== index && (
                          <button
                            onClick={() => {
                              const newProcesses = [
                                ...form.productionProcesses,
                              ];
                              newProcesses[index] = {
                                ...newProcesses[index],
                                image: null,
                                imageUrl: undefined,
                              };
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
                      <label className="text-sm font-medium text-slate-700 mb-2 block">
                        Thuyết minh quy trình{' '}
                        <span className="text-red-600 ml-1">*</span>
                      </label>
                      <textarea
                        id={`productionProcesses.${index}.description`}
                        className={`w-full h-48 p-3 border rounded-lg text-sm text-black focus:ring-2 outline-none resize-none shadow-sm transition-all ${
                          errors[`productionProcesses.${index}.description`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-300 focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                        placeholder="Mô tả chi tiết quy trình sản xuất..."
                        value={process.description}
                        onChange={(e) => {
                          onDeepChange(
                            'productionProcesses',
                            index,
                            'description',
                            e.target.value,
                          );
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
              <h4 className="text-sm font-bold text-slate-900 uppercase">
                2.3 Công trình xử lý
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Xử lý nước thải, khí thải, chất thải rắn hoặc loại công trình
                khác
              </p>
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
              <p className="text-sm font-medium">
                Chưa có công trình xử lý nào
              </p>
              <p className="text-xs mt-1">Nhấn "Thêm công trình" để bắt đầu</p>
            </div>
          ) : (
            <div className="space-y-6">
              {form.wastewaterProcesses.map((process, index) => (
                <div
                  key={index}
                  className="border border-slate-200 rounded-lg p-4 bg-blue-50/30"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h5 className="text-sm font-semibold text-slate-700">
                      Công trình {index + 1}
                    </h5>
                    <button
                      onClick={() => removeWastewaterProcess(index)}
                      className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>

                  {/* Treatment Type Selection */}
                  <div className="mb-4">
                    <label className="text-sm font-medium text-slate-700 mb-2 block">
                      Loại công trình xử lý
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {TREATMENT_TYPE_OPTIONS.map((option) => (
                        <label
                          key={option.value}
                          className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border transition-all ${
                            process.treatmentType === option.value
                              ? 'bg-blue-100 border-blue-500 text-blue-700'
                              : 'bg-white border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`treatmentType-${index}`}
                            checked={process.treatmentType === option.value}
                            onChange={() =>
                              updateWastewaterProcess(
                                index,
                                'treatmentType',
                                option.value,
                              )
                            }
                            className="text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-xs font-medium">
                            {option.label}
                          </span>
                        </label>
                      ))}
                    </div>

                    {/* Custom input when "Khác" is selected */}
                    {process.treatmentType === 'OTHER' && (
                      <div className="mt-2">
                        <input
                          type="text"
                          id={`wastewaterProcesses.${index}.customTreatmentType`}
                          className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 outline-none ${
                            errors[
                              `wastewaterProcesses.${index}.customTreatmentType`
                            ]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                          }`}
                          placeholder="Nhập loại công trình xử lý..."
                          value={process.customTreatmentType || ''}
                          onChange={(e) =>
                            onDeepChange(
                              'wastewaterProcesses',
                              index,
                              'customTreatmentType',
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Image Upload */}
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">
                        Sơ đồ quy trình xử lý{' '}
                        <span className="text-red-600 ml-1">*</span>
                      </label>
                      <div
                        id={`wastewaterProcesses.${index}.image`}
                        className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center bg-white hover:bg-slate-50 cursor-pointer relative h-48 transition-colors ${
                          errors[`wastewaterProcesses.${index}.image`]
                            ? 'border-red-500 bg-red-50'
                            : 'border-slate-300'
                        }`}
                      >
                        {uploadingIndex?.type === 'wastewater' &&
                        uploadingIndex?.index === index ? (
                          <div className="text-center text-slate-600">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-2"></div>
                            <p className="text-xs font-medium">
                              Đang upload...
                            </p>
                          </div>
                        ) : process.imageUrl || process.image ? (
                          <img
                            src={
                              process.image
                                ? URL.createObjectURL(process.image)
                                : process.imageUrl?.startsWith('http')
                                  ? process.imageUrl
                                  : `${API_BASE_URL}${process.imageUrl}`
                            }
                            className="h-full object-contain"
                            alt={`Treatment process ${index + 1}`}
                          />
                        ) : (
                          <div className="text-center text-slate-400">
                            <ImageIcon
                              className={`mx-auto mb-2 ${errors[`wastewaterProcesses.${index}.image`] ? 'text-red-500' : ''}`}
                              size={32}
                              strokeWidth={1.5}
                            />
                            <p
                              className={`text-xs font-medium ${errors[`wastewaterProcesses.${index}.image`] ? 'text-red-600' : ''}`}
                            >
                              Nhấn để tải ảnh
                            </p>
                            <p className="text-xs mt-1">
                              PNG, JPG (tối đa 5MB)
                            </p>
                          </div>
                        )}
                        <input
                          type="file"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) =>
                            handleWastewaterImageUpload(index, e)
                          }
                          accept="image/*"
                          disabled={uploadingIndex !== null}
                        />
                      </div>
                      {errors[`wastewaterProcesses.${index}.image`] && (
                        <p className="text-red-500 text-xs mt-1 error-boundary">
                          {errors[`wastewaterProcesses.${index}.image`]}
                        </p>
                      )}
                      {(process.imageUrl || process.image) &&
                        uploadingIndex?.index !== index && (
                          <button
                            onClick={() =>
                              updateWastewaterProcess(index, 'image', null)
                            }
                            className="mt-2 text-xs text-red-600 hover:underline"
                          >
                            Xóa ảnh
                          </button>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">
                        Thuyết minh quy trình xử lý{' '}
                        <span className="text-red-600 ml-1">*</span>
                      </label>
                      <textarea
                        id={`wastewaterProcesses.${index}.description`}
                        className={`w-full h-48 p-3 border rounded-lg text-sm focus:ring-2 outline-none resize-none shadow-sm ${
                          errors[`wastewaterProcesses.${index}.description`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                        }`}
                        placeholder="Mô tả công nghệ xử lý, công suất, hiệu quả..."
                        value={process.description}
                        onChange={(e) =>
                          onDeepChange(
                            'wastewaterProcesses',
                            index,
                            'description',
                            e.target.value,
                          )
                        }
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
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">
            3.1 Ranh giới địa lý của cơ sở
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <InputField
              label="Phía Đông giáp"
              required
              value={form.boundaryEast}
              onChange={(e: any) => onChange('boundaryEast', e.target.value)}
              onBlur={() => onBlur?.('boundaryEast')}
              error={errors.boundaryEast}
            />
            <InputField
              label="Phía Tây giáp"
              required
              value={form.boundaryWest}
              onChange={(e: any) => onChange('boundaryWest', e.target.value)}
              onBlur={() => onBlur?.('boundaryWest')}
              error={errors.boundaryWest}
            />
            <InputField
              label="Phía Nam giáp"
              required
              value={form.boundarySouth}
              onChange={(e: any) => onChange('boundarySouth', e.target.value)}
              onBlur={() => onBlur?.('boundarySouth')}
              error={errors.boundarySouth}
            />
            <InputField
              label="Phía Bắc giáp"
              required
              value={form.boundaryNorth}
              onChange={(e: any) => onChange('boundaryNorth', e.target.value)}
              onBlur={() => onBlur?.('boundaryNorth')}
              error={errors.boundaryNorth}
            />
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            3.2 Bảng hạng mục công trình
          </h4>
          <ActionButton
            onClick={() =>
              onAddRow('infrastructureList', { name: '', area: '' })
            }
            icon={Plus}
            label="Thêm hạng mục"
          />
        </div>
        <div className="bg-slate-50/50 rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-white border-b border-slate-100">
                <th className="p-4 w-16 text-center text-slate-400 font-bold uppercase tracking-wider">
                  #
                </th>
                <th className="p-4 text-slate-500 font-bold uppercase tracking-wider">
                  Hạng mục
                </th>
                <th className="p-4 text-slate-500 font-bold uppercase tracking-wider">
                  Diện tích (m²)
                </th>
                <th className="p-4 w-16 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {form.infrastructureList.map((item, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-white transition-colors group/row"
                >
                  <td className="p-4 text-center font-bold text-slate-300 group-hover/row:text-emerald-500 transition-colors">
                    {idx + 1}
                  </td>
                  <td className="p-4">
                    <input
                      id={`infrastructureList.${idx}.name`}
                      className={`w-full bg-white border rounded-xl px-3 py-2 text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                        errors[`infrastructureList.${idx}.name`]
                          ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                          : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                      }`}
                      placeholder="Tên hạng mục..."
                      value={item.name}
                      onBlur={() =>
                        onBlur?.(`infrastructureList.${idx}.name` as any)
                      }
                      onChange={(e) =>
                        onDeepChange(
                          'infrastructureList',
                          idx,
                          'name',
                          e.target.value,
                        )
                      }
                    />
                  </td>
                  <td className="p-4">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      id={`infrastructureList.${idx}.area`}
                      className={`w-full bg-white border rounded-xl px-3 py-2 text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                        errors[`infrastructureList.${idx}.area`]
                          ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                          : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                      }`}
                      placeholder="0"
                      value={item.area ?? ''}
                      onBlur={() =>
                        onBlur?.(`infrastructureList.${idx}.area` as any)
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        const onlyDigits = v.replace(/\D/g, '');
                        onDeepChange(
                          'infrastructureList',
                          idx,
                          'area',
                          onlyDigits,
                        );
                      }}
                    />
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => onRemoveRow('infrastructureList', idx)}
                      className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                      title="Xóa hạng mục"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 4. QUY MÔ */}
      <SectionCard title="4. Quy Mô" icon={Scale}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <InputField
            id="landArea"
            type="number"
            label="Diện tích cơ sở thực hiện (m²)"
            required
            value={form.landArea}
            onChange={(e: any) => {
              onChange('landArea', e.target.value);
            }}
            onBlur={() => onBlur?.('landArea')}
            onKeyDown={(e: any) => {
              if (['e', 'E', '+', '-'].includes(e.key)) {
                e.preventDefault();
              }
            }}
            min={0}
            placeholder="VD: 5000"
            error={errors.landArea}
          />
          <InputField
            id="designCapacity"
            type="number"
            label="Công suất thiết kế"
            required
            value={form.designCapacity}
            onChange={(e: any) => {
              onChange('designCapacity', e.target.value);
            }}
            onBlur={() => onBlur?.('designCapacity')}
            onKeyDown={(e: any) => {
              if (['e', 'E', '+', '-'].includes(e.key)) {
                e.preventDefault();
              }
            }}
            min={0}
            error={errors.designCapacity}
          />
          <InputField
            id="initialCapital"
            type="number"
            label="Tổng vốn điều lệ ban đầu (VNĐ)"
            required
            value={form.initialCapital}
            onChange={(e: any) => {
              onChange('initialCapital', e.target.value);
            }}
            onBlur={() => onBlur?.('initialCapital')}
            onKeyDown={(e: any) => {
              if (['e', 'E', '+', '-'].includes(e.key)) {
                e.preventDefault();
              }
            }}
            min={0}
            error={errors.initialCapital}
          />
          <InputField
            id="workerCount"
            type="number"
            label="Số lượng lao động"
            required
            value={form.workerCount}
            onChange={(e: any) => {
              onChange('workerCount', e.target.value);
            }}
            onBlur={() => onBlur?.('workerCount')}
            onKeyDown={(e: any) => {
              if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                e.preventDefault();
              }
            }}
            min={0}
            error={errors.workerCount}
          />
          <div className="md:col-span-2">
            <InputField
              id="projectLocation"
              label="Vị trí thực hiện dự án"
              required
              value={form.projectLocation}
              onChange={(e: any) => onChange('projectLocation', e.target.value)}
              onBlur={() => onBlur?.('projectLocation')}
              error={errors.projectLocation}
            />
          </div>
        </div>

        {/* Thông tin thời gian làm việc */}
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">
            4.1 Thông tin thời gian làm việc
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InputField
              id="workHoursPerShift"
              type="number"
              label="Số giờ làm việc/ca"
              required
              value={form.workHoursPerShift}
              onChange={(e: any) => {
                onChange('workHoursPerShift', e.target.value);
              }}
              onBlur={() => onBlur?.('workHoursPerShift')}
              onKeyDown={(e: any) => {
                if (['e', 'E', '+', '-'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              min={0}
              max={24}
              placeholder="VD: 8"
              error={errors.workHoursPerShift}
            />
            <InputField
              id="shiftsPerDay"
              type="number"
              label="Số ca/ngày"
              required
              value={form.shiftsPerDay}
              onChange={(e: any) => onChange('shiftsPerDay', e.target.value)}
              onBlur={() => onBlur?.('shiftsPerDay')}
              onKeyDown={(e: any) => {
                if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              min={0}
              max={5}
              placeholder="VD: 3"
              error={errors.shiftsPerDay}
            />
            <InputField
              id="workingDaysPerMonth"
              type="number"
              label="Số ngày hoạt động/tháng"
              required
              value={form.workingDaysPerMonth}
              onChange={(e: any) => {
                onChange('workingDaysPerMonth', e.target.value);
              }}
              onBlur={() => onBlur?.('workingDaysPerMonth')}
              onKeyDown={(e: any) => {
                if (['e', 'E', '+', '-'].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              min={0}
              max={31}
              placeholder="VD: 26"
              error={errors.workingDaysPerMonth}
            />
          </div>
        </div>

        {/* Sơ đồ tổ chức */}
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">
            4.2 Sơ đồ tổ chức
          </h4>
          <div
            id="orgChartImage"
            className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer relative h-64 transition-colors ${
              errors.orgChartImage
                ? 'border-red-500 bg-red-50'
                : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
            }`}
          >
            {uploadingIndex?.type === 'orgChart' ? (
              <div className="text-center text-slate-600">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-3"></div>
                <p className="text-sm font-medium">
                  Đang upload sơ đồ tổ chức...
                </p>
              </div>
            ) : form.orgChartImageUrl || form.orgChartImage ? (
              <img
                src={
                  form.orgChartImage
                    ? URL.createObjectURL(form.orgChartImage)
                    : form.orgChartImageUrl?.startsWith('http')
                      ? form.orgChartImageUrl
                      : `${API_BASE_URL}${form.orgChartImageUrl}`
                }
                className="h-full object-contain"
                alt="Org chart"
              />
            ) : (
              <div className="text-center text-slate-400">
                <Upload
                  className={`mx-auto mb-3 ${errors.orgChartImage ? 'text-red-500' : ''}`}
                  size={48}
                  strokeWidth={1.5}
                />
                <p
                  className={`text-sm font-medium ${errors.orgChartImage ? 'text-red-600' : ''}`}
                >
                  Nhấn để tải sơ đồ tổ chức
                </p>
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
          {errors.orgChartImage && (
            <p className="text-red-500 text-xs mt-1 error-boundary">
              {errors.orgChartImage}
            </p>
          )}
          {(form.orgChartImageUrl || form.orgChartImage) &&
            uploadingIndex?.type !== 'orgChart' && (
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
        <div className="mb-6 mt-10">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                4.3 Sản phẩm và sản lượng
              </h4>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">
                Danh sách các sản phẩm và sản lượng trong kỳ báo cáo
              </p>
            </div>
            <ActionButton
              onClick={() => {
                const newItem: ProductOutputItem = {
                  sortOrder: form.productOutputs.length + 1,
                  productName: '',
                  unit: 'tấn/năm',
                  outputAmount: '',
                };
                onChange('productOutputs', [...form.productOutputs, newItem]);
              }}
              icon={Plus}
              label="Thêm sản phẩm"
            />
          </div>

          <div className="bg-slate-50/50 rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-white border-b border-slate-100">
                  <th className="p-4 w-16 text-center text-slate-400 font-bold uppercase tracking-wider">
                    #
                  </th>
                  <th className="p-4 text-slate-500 font-bold uppercase tracking-wider">
                    Sản phẩm <span className="text-rose-500">*</span>
                  </th>
                  <th className="p-4 w-40 text-slate-500 font-bold uppercase tracking-wider">
                    Đơn vị tính <span className="text-rose-500">*</span>
                  </th>
                  <th className="p-4 w-40 text-right text-slate-500 font-bold uppercase tracking-wider">
                    Sản lượng <span className="text-rose-500">*</span>
                  </th>
                  <th className="p-4 w-16 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.productOutputs.map((item, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-white transition-colors group/row"
                  >
                    <td className="p-4 text-center font-bold text-slate-300 group-hover/row:text-emerald-500 transition-colors">
                      {idx + 1}
                    </td>
                    <td className="p-4">
                      <input
                        id={`productOutputs.${idx}.productName`}
                        className={`w-full bg-white border rounded-xl px-3 py-2 text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                          errors[`productOutputs.${idx}.productName`]
                            ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                            : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                        }`}
                        placeholder="Tên sản phẩm..."
                        value={item.productName}
                        onChange={(e) => {
                          onDeepChange(
                            'productOutputs',
                            idx,
                            'productName',
                            e.target.value,
                          );
                        }}
                        onBlur={() =>
                          onBlur?.(`productOutputs.${idx}.productName` as any)
                        }
                      />
                    </td>
                    <td className="p-4">
                      <input
                        id={`productOutputs.${idx}.unit`}
                        className={`w-full bg-white border rounded-xl px-3 py-2 text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                          errors[`productOutputs.${idx}.unit`]
                            ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                            : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                        }`}
                        placeholder="tấn/năm"
                        value={item.unit}
                        onChange={(e) => {
                          onDeepChange(
                            'productOutputs',
                            idx,
                            'unit',
                            e.target.value,
                          );
                        }}
                        onBlur={() =>
                          onBlur?.(`productOutputs.${idx}.unit` as any)
                        }
                      />
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        id={`productOutputs.${idx}.outputAmount`}
                        className={`w-full bg-white border rounded-xl px-3 py-2 text-slate-700 shadow-sm text-right transition-all focus:outline-none focus:ring-4 ${
                          errors[`productOutputs.${idx}.outputAmount`]
                            ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                            : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                        }`}
                        min={0}
                        placeholder="0"
                        value={item.outputAmount}
                        onChange={(e) => {
                          const v = e.target.value;
                          onDeepChange(
                            'productOutputs',
                            idx,
                            'outputAmount',
                            v,
                          );
                        }}
                        onBlur={() =>
                          onBlur?.(`productOutputs.${idx}.outputAmount` as any)
                        }
                        onKeyDown={(e) => {
                          if (['e', 'E', '+', '-'].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                      />
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => onRemoveRow('productOutputs', idx)}
                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        title="Xóa sản phẩm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {form.productOutputs.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-slate-400 italic"
                    >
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
                <h4 className="text-sm font-bold text-slate-900 uppercase mb-1 tracking-wide">
                  4.4 Bể hấp thụ khí nhà kính
                </h4>
                <p className="text-xs text-slate-500">
                  Các bể hấp thụ CO₂ trong phạm vi hoạt động của cơ sở (Công
                  thức: Hấp thụ = Diện tích × Hệ số hấp thụ)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const newItem: CarbonSinkItem = {
                  areaHa: '',
                  absorptionFactor: 2.0,
                  isDisplayed: true,
                  sinkType: '',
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
                  const absorptionValue =
                    item.areaHa && item.absorptionFactor
                      ? (
                          parseFloat(item.areaHa) * item.absorptionFactor
                        ).toFixed(2)
                      : '-';

                  return (
                    <tr key={idx} className="hover:bg-green-50/50">
                      <td className="p-3 text-center font-semibold text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          id={`carbonSinks.${idx}.area`}
                          className={`w-full border rounded px-2 py-1.5 text-xs text-right focus:outline-none focus:ring-1 shadow-sm ${
                            errors[`carbonSinks.${idx}.area`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-300 text-black focus:border-green-500 focus:ring-green-500/20'
                          }`}
                          placeholder="0.00"
                          value={item.areaHa}
                          onChange={(e) => {
                            const updated = [...form.carbonSinks];
                            updated[idx] = {
                              ...updated[idx],
                              areaHa: e.target.value,
                            };
                            onChange('carbonSinks', updated);
                          }}
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          className={`w-full border rounded px-2 py-1.5 text-xs text-right focus:outline-none focus:ring-1 shadow-sm ${
                            errors[`carbonSinks.${idx}.absorptionFactor`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-300 text-black focus:border-green-500 focus:ring-green-500/20'
                          }`}
                          placeholder="2.0"
                          value={item.absorptionFactor}
                          onChange={(e) => {
                            const updated = [...form.carbonSinks];
                            updated[idx] = {
                              ...updated[idx],
                              absorptionFactor:
                                parseFloat(e.target.value) || 2.0,
                            };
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
                              updated[idx] = {
                                ...updated[idx],
                                isDisplayed: e.target.checked,
                              };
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
                            const updated = form.carbonSinks.filter(
                              (_, i) => i !== idx,
                            );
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
                    <td
                      colSpan={6}
                      className="p-8 text-center text-slate-400 italic"
                    >
                      Chưa có bể hấp thụ. Nhấn "Thêm bể hấp thụ" để thêm mới.
                    </td>
                  </tr>
                )}
                {form.carbonSinks.length > 0 && (
                  <tr className="bg-green-100/50 font-bold">
                    <td colSpan={3} className="p-3 text-right text-slate-700">
                      Tổng hấp thụ:
                    </td>
                    <td className="p-3 text-right text-green-700 text-sm">
                      {form.carbonSinks
                        .filter((s) => s.areaHa && s.absorptionFactor)
                        .reduce(
                          (sum, s) =>
                            sum +
                            parseFloat(s.areaHa || '0') *
                              (s.absorptionFactor || 2.0),
                          0,
                        )
                        .toFixed(2)}{' '}
                      tCO₂/năm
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
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Ranh giới tổ chức <span className="text-red-600">*</span>
            </label>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                <input
                  type="radio"
                  name="method"
                  checked={form.boundaryMethod === 'OPERATIONAL_CONTROL'}
                  onChange={() =>
                    onChange('boundaryMethod', 'OPERATIONAL_CONTROL')
                  }
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-black">Kiểm soát vận hành</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                <input
                  type="radio"
                  name="method"
                  checked={form.boundaryMethod === 'FINANCIAL_CONTROL'}
                  onChange={() =>
                    onChange('boundaryMethod', 'FINANCIAL_CONTROL')
                  }
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-black">Kiểm soát tài chính</span>
              </label>
            </div>
          </div>
        </div>

        {/* Phạm vi nhận diện nguồn phát thải */}
        <div className="mt-10">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                Phạm vi nhận diện nguồn phát thải khí nhà kính
              </h4>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">
                Nhận diện các nguồn phát thải khí nhà kính trong phạm vi hoạt
                động
              </p>
            </div>
            <ActionButton
              onClick={() =>
                onAddRow('emissionSources', {
                  scope: 'scope1',
                  category: '',
                  source: '',
                  activity: '',
                  ghg: '',
                })
              }
              icon={Plus}
              label="Thêm nguồn"
            />
          </div>

          <div className="bg-slate-50/50 rounded-2xl border border-slate-200/60 overflow-x-auto shadow-sm">
            <table className="w-full text-xs text-left min-w-[1200px]">
              <thead>
                <tr className="bg-white border-b border-slate-100">
                  <th className="p-4 w-40 text-slate-400 font-bold uppercase tracking-wider">
                    Phạm vi
                  </th>
                  <th className="p-4 w-64 text-slate-500 font-bold uppercase tracking-wider">
                    Nguồn phát thải
                  </th>
                  <th className="p-4 w-64 text-slate-500 font-bold uppercase tracking-wider">
                    Loại nhiên liệu
                  </th>
                  <th className="p-4 flex-1 min-w-[200px] text-slate-500 font-bold uppercase tracking-wider">
                    Hoạt động/Thiết bị
                  </th>
                  <th className="p-4 w-40 text-slate-500 font-bold uppercase tracking-wider">
                    GHG phát sinh
                  </th>
                  <th className="p-4 w-16 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.emissionSources.map((item, idx) => {
                  const scopeConfig = EMISSION_SOURCE_CONFIG[item.scope];
                  const categories = scopeConfig?.categories || {};
                  const categoryConfig = item.category
                    ? (categories as any)[item.category]
                    : null;
                  const sources = categoryConfig?.sources || [];
                  const hasSourceName = categoryConfig?.hasSourceName || false;

                  return (
                    <tr
                      key={idx}
                      className="hover:bg-white transition-colors group/row"
                    >
                      <td className="p-3 w-40">
                        <select
                          id={`emissionSources.${idx}.scope`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`emissionSources.${idx}.scope`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.scope}
                          onChange={(e) => {
                            const newScope = e.target.value as
                              | 'scope1'
                              | 'scope2'
                              | 'scope3';
                            const newItems = [...form.emissionSources];
                            newItems[idx] = {
                              ...newItems[idx],
                              scope: newScope,
                              category: '',
                              source: '',
                              ghg: '',
                            };
                            onChange('emissionSources', newItems);
                          }}
                          onBlur={() =>
                            onBlur?.(`emissionSources.${idx}.scope` as any)
                          }
                        >
                          <option value="scope1">Phạm vi 1</option>
                          <option value="scope2">Phạm vi 2</option>
                          <option value="scope3">Phạm vi 3</option>
                        </select>
                      </td>
                      <td className="p-3 w-64">
                        <select
                          id={`emissionSources.${idx}.category`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`emissionSources.${idx}.category`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.category}
                          onChange={(e) => {
                            const newCategory = e.target.value;
                            const newCategoryConfig = (categories as any)[
                              newCategory
                            ];
                            const newItems = [...form.emissionSources];

                            // For scope1 & scope2: auto-set GHG from first source
                            // For scope3: user must select GHG manually
                            if (
                              item.scope !== 'scope3' &&
                              !newCategoryConfig?.hasSourceName &&
                              newCategoryConfig?.sources[0]
                            ) {
                              newItems[idx] = {
                                ...newItems[idx],
                                category: newCategory,
                                source: newCategoryConfig.sources[0].label,
                                ghg: newCategoryConfig.sources[0].ghg,
                              };
                            } else {
                              newItems[idx] = {
                                ...newItems[idx],
                                category: newCategory,
                                source: '',
                                ghg: '',
                              };
                            }
                            onChange('emissionSources', newItems);
                          }}
                          onBlur={() =>
                            onBlur?.(`emissionSources.${idx}.category` as any)
                          }
                        >
                          <option value="">-- Chọn loại --</option>
                          {Object.entries(categories).map(
                            ([key, cat]: [string, any]) => (
                              <option key={key} value={key}>
                                {cat.label}
                              </option>
                            ),
                          )}
                        </select>
                      </td>
                      <td className="p-3 w-64">
                        {hasSourceName ? (
                          <select
                            id={`emissionSources.${idx}.source`}
                            className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                              errors[`emissionSources.${idx}.source`]
                                ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                                : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                            }`}
                            value={item.source}
                            onChange={(e) => {
                              const selectedSource = sources.find(
                                (s: any) => s.value === e.target.value,
                              );
                              const newItems = [...form.emissionSources];

                              // For scope1 & scope2: auto-set GHG from selected source
                              // For scope3: reset GHG, user must select manually
                              const ghgValue =
                                item.scope !== 'scope3'
                                  ? selectedSource?.ghg || ''
                                  : '';

                              newItems[idx] = {
                                ...newItems[idx],
                                source: e.target.value,
                                ghg: ghgValue,
                              };
                              onChange('emissionSources', newItems);
                            }}
                            onBlur={() =>
                              onBlur?.(`emissionSources.${idx}.source` as any)
                            }
                            disabled={!item.category}
                          >
                            <option value="">-- Chọn --</option>
                            {sources.map((src: any) => (
                              <option key={src.value} value={src.value}>
                                {src.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id={`emissionSources.${idx}.source`}
                            className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                              errors[`emissionSources.${idx}.source`]
                                ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                                : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                            }`}
                            placeholder="Nhập loại (nếu có)..."
                            value={item.source}
                            onChange={(e) =>
                              onDeepChange(
                                'emissionSources',
                                idx,
                                'source',
                                e.target.value,
                              )
                            }
                            onBlur={() =>
                              onBlur?.(`emissionSources.${idx}.source` as any)
                            }
                            disabled={!item.category}
                          />
                        )}
                      </td>
                      <td className="p-3 flex-1 min-w-[200px]">
                        <input
                          id={`emissionSources.${idx}.activity`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`emissionSources.${idx}.activity`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          placeholder="Nhập hoạt động/thiết bị..."
                          value={item.activity}
                          onChange={(e) =>
                            onDeepChange(
                              'emissionSources',
                              idx,
                              'activity',
                              e.target.value,
                            )
                          }
                          onBlur={() =>
                            onBlur?.(`emissionSources.${idx}.activity` as any)
                          }
                        />
                      </td>
                      <td className="p-3 w-40">
                        {item.scope === 'scope3' ? (
                          <select
                            id={`emissionSources.${idx}.ghg`}
                            className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                              errors[`emissionSources.${idx}.ghg`]
                                ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                                : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                            }`}
                            value={item.ghg}
                            onChange={(e) =>
                              onDeepChange(
                                'emissionSources',
                                idx,
                                'ghg',
                                e.target.value,
                              )
                            }
                            onBlur={() =>
                              onBlur?.(`emissionSources.${idx}.ghg` as any)
                            }
                            disabled={!item.source && hasSourceName}
                          >
                            <option value="">-- Chọn GHG --</option>
                            {sources.map((src: any) => (
                              <option key={src.value} value={src.ghg}>
                                {src.ghg}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            disabled
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-center font-semibold text-slate-600 shadow-inner"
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
                    <td
                      colSpan={6}
                      className="p-8 text-center text-slate-400 italic"
                    >
                      Chưa có dữ liệu. Nhấn "Thêm nguồn" để bắt đầu nhận diện
                      nguồn phát thải.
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
