import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Globe,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import axios from 'axios';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'outline';
    size?: 'md' | 'lg';
  }
> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none disabled:opacity-50';
  const variants = {
    primary: 'bg-green-600 text-white hover:bg-green-700 shadow-md',
    outline:
      'border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-900',
  };
  const sizes = { md: 'h-11 px-5 text-sm', lg: 'h-12 px-8 text-base' };
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const EMISSION_CATEGORIES = [
  { code: 'S1_STATIONARY', label: 'Đốt cháy cố định', scope: 'SCOPE1' },
  { code: 'S1_MOBILE', label: 'Đốt cháy di động', scope: 'SCOPE1' },
  { code: 'S1_REFRIGERANT', label: 'Rò rỉ môi chất lạnh', scope: 'SCOPE1' },
  { code: 'S1_WASTEWATER', label: 'Xử lý nước thải', scope: 'SCOPE1' },
  { code: 'S2_ELECTRICITY', label: 'Tiêu thụ điện năng', scope: 'SCOPE2' },
];

interface Province {
  code: number;
  name: string;
  division_type: string;
  codename: string;
  phone_code: number;
  wards: any[];
}

interface Ward {
  code: number;
  name: string;
  division_type: string;
  codename: string;
  province_code: number;
}

const CompanySetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Geo State
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<
    number | null
  >(null);

  // Form State
  const [form, setForm] = useState({
    name: '',
    sector: '',
    country: 'Việt Nam',
    state: '',
    city: '',
    address: '',
    postalCode: '',
    emissionCategories: EMISSION_CATEGORIES.map((cat) => ({
      categoryCode: cat.code,
      scope: cat.scope,
      isEnabled: true,
    })),
  });

  // Error State
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Touched State (to show errors only after user interaction)
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        // Updated to V2 API (Post-merger)
        const response = await axios.get(
          'https://provinces.open-api.vn/api/v2/p/?depth=1',
        );
        setProvinces(response.data);
      } catch (error) {
        console.error('Error fetching provinces:', error);
      }
    };
    fetchProvinces();
  }, []);

  const handleProvinceChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const provinceCode = Number(e.target.value);
    const province = provinces.find((p) => p.code === provinceCode);

    setSelectedProvinceCode(provinceCode);
    setWards([]);
    setForm((prev) => ({
      ...prev,
      state: province ? province.name : '',
      city: '',
    }));

    // Validate immediately
    if (touched.state) {
      const error = validateField('state', province ? province.name : '');
      setErrors((prev) => ({ ...prev, state: error }));
    }

    if (provinceCode) {
      try {
        // Updated to V2 API (Post-merger) - Fetch wards directly
        const response = await axios.get(
          `https://provinces.open-api.vn/api/v2/p/${provinceCode}?depth=2`,
        );
        setWards(response.data.wards);
      } catch (error) {
        console.error('Error fetching wards:', error);
      }
    }
  };

  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const wardName = e.target.value;
    handleChange('city', wardName);
    handleBlur('city');
  };

  const validateField = (name: string, value: any): string => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Tên công ty là bắt buộc';
        if (value.trim().length < 3)
          return 'Tên công ty phải có ít nhất 3 ký tự';
        if (value.trim().length > 255)
          return 'Tên công ty không được vượt quá 255 ký tự';
        return '';

      case 'sector':
        if (!value) return 'Vui lòng chọn lĩnh vực hoạt động';
        return '';

      case 'country':
        if (!value.trim()) return 'Quốc gia là bắt buộc';
        return '';

      case 'state':
        if (!value.trim()) return 'Tỉnh/Thành phố là bắt buộc';
        return '';

      case 'address':
        if (!value.trim()) return 'Địa chỉ chi tiết là bắt buộc';
        if (value.trim().length < 5) return 'Địa chỉ phải có ít nhất 5 ký tự';
        return '';

      case 'postalCode':
        if (value && !/^[0-9]+$/.test(value))
          return 'Mã bưu điện chỉ được chứa số';
        if (value && (value.length < 5 || value.length > 10))
          return 'Mã bưu điện phải từ 5-10 ký tự';
        return '';

      default:
        return '';
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, (form as any)[field]);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear error immediately when user fixes it if touched
    if (touched[field]) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const handleToggleCategory = (code: string) => {
    setForm((prev) => ({
      ...prev,
      emissionCategories: prev.emissionCategories.map((cat) =>
        cat.categoryCode === code ? { ...cat, isEnabled: !cat.isEnabled } : cat,
      ),
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    const fieldsToValidate = [
      'name',
      'sector',
      'country',
      'state',
      'address',
      'postalCode',
    ];

    fieldsToValidate.forEach((field) => {
      const error = validateField(field, (form as any)[field]);
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);
    setTouched(
      fieldsToValidate.reduce((acc, field) => ({ ...acc, [field]: true }), {}),
    );

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return; // Stop submission
    }

    if (!user?.companyId) {
      alert('❌ Không tìm thấy thông tin công ty');
      return;
    }

    try {
      setLoading(true);
      // Clean data before sending
      const cleanData = {
        ...form,
        name: form.name.trim(),
        country: form.country.trim(),
        state: form.state.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode.trim(),
      };

      await api.patch(`/companies/${user.companyId}`, cleanData);
      navigate('/facilities/new');
    } catch (error: any) {
      console.error('Error saving company:', error);
      alert('❌ Lỗi: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Helper for input classes
  const getInputClass = (fieldName: string) => {
    const hasError = errors[fieldName] && touched[fieldName];
    return `w-full px-4 py-2.5 rounded-lg border-2 transition-colors text-black placeholder-slate-400 focus:outline-none ${
      hasError
        ? 'border-red-500 focus:border-red-500 bg-red-50'
        : 'border-slate-200 focus:border-green-500'
    }`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-6">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 px-8 py-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-lg">
              <Building2 className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold">Thiết lập thông tin Công ty</h1>
          </div>
          <p className="text-green-100 text-sm">
            Bước 1/2: Vui lòng cung cấp thông tin cơ bản về công ty của bạn
          </p>
        </div>

        {/* Progress Bar */}
        <div className="px-8 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                1
              </div>
              <span className="font-medium text-black">Thông tin công ty</span>
            </div>
            <div className="flex-1 h-0.5 bg-slate-200"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-200 text-black flex items-center justify-center font-bold text-sm">
                2
              </div>
              <span className="text-black">Cơ sở đầu tiên</span>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Company Name */}
          <div>
            <label className="block text-sm font-semibold text-black mb-2">
              Tên công ty <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              className={getInputClass('name')}
              placeholder="VD: Công ty TNHH GreenTrack Việt Nam"
            />
            {touched.name && errors.name && (
              <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                ⚠ {errors.name}
              </p>
            )}
          </div>

          {/* Sector */}
          <div>
            <label className="text-sm font-semibold text-black mb-2 flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Lĩnh vực hoạt động <span className="text-red-500">*</span>
            </label>
            <select
              name="sector"
              value={form.sector}
              onChange={(e) => handleChange('sector', e.target.value)}
              onBlur={() => handleBlur('sector')}
              className={getInputClass('sector')}
            >
              <option value="">-- Chọn lĩnh vực --</option>
              <option value="Sản xuất">Sản xuất</option>
              <option value="Dệt may">Dệt may</option>
              <option value="Thực phẩm & Đồ uống">Thực phẩm & Đồ uống</option>
              <option value="Hóa chất">Hóa chất</option>
              <option value="Điện tử">Điện tử</option>
              <option value="Xây dựng">Xây dựng</option>
              <option value="Vận tải">Vận tải</option>
              <option value="Khác">Khác</option>
            </select>
            {touched.sector && errors.sector && (
              <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                ⚠ {errors.sector}
              </p>
            )}
          </div>

          {/* Address Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Quốc gia <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="country"
                value={form.country}
                onChange={(e) => handleChange('country', e.target.value)}
                onBlur={() => handleBlur('country')}
                className={getInputClass('country')}
              />
              {touched.country && errors.country && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  ⚠ {errors.country}
                </p>
              )}
            </div>

            {/* Province */}
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Tỉnh/Thành phố <span className="text-red-500">*</span>
              </label>
              <select
                name="state"
                value={selectedProvinceCode || ''}
                onChange={handleProvinceChange}
                onBlur={() => handleBlur('state')}
                className={getInputClass('state')}
              >
                <option value="">-- Chọn Tỉnh/Thành phố --</option>
                {provinces.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name}
                  </option>
                ))}
              </select>
              {touched.state && errors.state && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  ⚠ {errors.state}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Ward / Commune */}
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Phường/Xã
              </label>
              <select
                name="city"
                value={form.city}
                onChange={handleWardChange}
                disabled={!selectedProvinceCode}
                className={`${getInputClass('city')} ${!selectedProvinceCode ? 'bg-slate-50 opacity-60 cursor-not-allowed' : ''}`}
              >
                <option value="">-- Chọn Phường/Xã --</option>
                {wards.map((w) => (
                  <option key={w.code} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Mã bưu điện
              </label>
              <input
                type="text"
                name="postalCode"
                value={form.postalCode}
                onChange={(e) => handleChange('postalCode', e.target.value)}
                onBlur={() => handleBlur('postalCode')}
                className={getInputClass('postalCode')}
                placeholder="VD: 700000"
              />
              {touched.postalCode && errors.postalCode && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  ⚠ {errors.postalCode}
                </p>
              )}
            </div>
          </div>

          {/* Full Address */}
          <div>
            <label className="text-sm font-semibold text-black mb-2 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Địa chỉ chi tiết <span className="text-red-500">*</span>
            </label>
            <textarea
              name="address"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              onBlur={() => handleBlur('address')}
              rows={3}
              className={`${getInputClass('address')} resize-none`}
              placeholder="VD: 123 đường ABC, Phường XYZ"
            />
            {touched.address && errors.address && (
              <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                ⚠ {errors.address}
              </p>
            )}
          </div>

          {/* Emission Categories */}
          <div className="border-t-2 border-slate-100 pt-6">
            <h3 className="text-lg font-bold text-black mb-3 flex items-center gap-2">
              <Globe className="h-5 w-5 text-green-600" />
              Cấu hình Phạm vi Phát thải
            </h3>
            <p className="text-sm text-black mb-4">
              Chọn các loại phát thải mà công ty bạn muốn theo dõi và báo cáo
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {EMISSION_CATEGORIES.map((cat) => {
                const isEnabled =
                  form.emissionCategories.find(
                    (c) => c.categoryCode === cat.code,
                  )?.isEnabled ?? true;
                return (
                  <button
                    key={cat.code}
                    type="button"
                    onClick={() => handleToggleCategory(cat.code)}
                    className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                      isEnabled
                        ? 'bg-green-50 border-green-500 shadow-sm'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-semibold text-black">
                        {cat.label}
                      </div>
                      <div className="text-xs text-black">{cat.scope}</div>
                    </div>
                    {isEnabled && (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6 border-t-2 border-slate-100">
            <p className="text-sm text-black">
              <span className="text-red-500">*</span> Trường bắt buộc
            </p>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="gap-2"
            >
              {loading ? 'Đang lưu...' : 'Tiếp theo →'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanySetupPage;
