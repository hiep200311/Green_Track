import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Globe,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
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
  { code: 'S1_FUGITIVE', label: 'Rò rỉ môi chất lạnh', scope: 'SCOPE1' },
  { code: 'S1_WASTEWATER', label: 'Xử lý nước thải', scope: 'SCOPE1' },
  { code: 'S2_ELECTRICITY', label: 'Tiêu thụ điện năng', scope: 'SCOPE2' },
  { code: null, label: 'Phát thải gián tiếp khác', scope: 'SCOPE3' },
];

const CompanySetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: '',
    sector: '',
    country: 'Việt Nam',
    state: '', // Province Code
    stateName: '', // Province Name for display/storage if needed
    city: '', // District Code
    cityName: '', // District Name
    address: '',
    postalCode: '',
    emissionCategories: EMISSION_CATEGORIES.map((cat) => ({
      categoryCode: cat.code,
      scope: cat.scope,
      isEnabled: true,
    })),
  });

  // Fetch Provinces on Mount
  React.useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const { data } = await api.get('/locations/provinces');
        setProvinces(data);
      } catch (error) {
        console.error('Error fetching provinces:', error);
      }
    };
    fetchProvinces();
  }, []);

  // Update Districts when Province changes
  React.useEffect(() => {
    // Debugging logs from Antigravity
    console.log(
      'CompanySetupPage: form.state changed to:',
      form.state,
      typeof form.state,
    );

    if (form.state) {
      // Ensure we compare numbers with numbers (form.state is likely proper string from select)
      const stateCode = Number(form.state);
      console.log('CompanySetupPage: Finding province with code:', stateCode);

      const selectedProvince = provinces.find(
        (p) => p.code === stateCode || p.code == form.state,
      );

      console.log('CompanySetupPage: Selected Province:', selectedProvince);

      if (selectedProvince) {
        if (
          selectedProvince.districts &&
          Array.isArray(selectedProvince.districts)
        ) {
          console.log(
            `CompanySetupPage: Found ${selectedProvince.districts.length} districts.`,
          );
          setDistricts(selectedProvince.districts);
        } else {
          console.warn(
            'CompanySetupPage: Province found but districts invalid/missing. Fetching details...',
          );
          // Fallback: Fetch details for this province specifically
          api
            .get(`/locations/provinces/${form.state}`)
            .then(({ data }) => {
              if (data && data.districts) {
                setDistricts(data.districts);
              } else {
                setDistricts([]);
              }
            })
            .catch((err) => {
              console.error('Failed to fetch province details', err);
              setDistricts([]);
            });
        }
      } else {
        console.warn('CompanySetupPage: Province not found!');
        setDistricts([]);
      }
    } else {
      setDistricts([]);
    }
  }, [form.state, provinces]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = 'Vui lòng nhập tên công ty';
    if (!form.sector) newErrors.sector = 'Vui lòng chọn lĩnh vực hoạt động';
    if (!form.state) newErrors.state = 'Vui lòng chọn Tỉnh/Thành phố';
    if (!form.city) newErrors.city = 'Vui lòng chọn Quận/Huyện';
    if (!form.address.trim())
      newErrors.address = 'Vui lòng nhập địa chỉ chi tiết';
    if (form.postalCode && !/^\d+$/.test(form.postalCode)) {
      newErrors.postalCode = 'Mã bưu điện chỉ được chứa số';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleToggleCategory = (code: string | null) => {
    setForm((prev) => ({
      ...prev,
      emissionCategories: prev.emissionCategories.map((cat) =>
        cat.categoryCode === code ? { ...cat, isEnabled: !cat.isEnabled } : cat,
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      const firstErrorField = document.querySelector('.error-message');
      firstErrorField?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!user?.companyId) {
      alert('❌ Không tìm thấy thông tin công ty');
      return;
    }

    try {
      setLoading(true);
      // Construct payload with names instead of codes if needed, or keep codes based on backend requirement.
      // Assuming backend wants the string names for display or specific format.
      // If backend expects codes, send form as is.
      // Here we map codes back to names for the 'state' and 'city' fields before sending if the backend expects text.
      // However, usually keeping it consistent is better. Let's send what the form has, but ensuring 'state' and 'city' are populated.
      // If the original backend expected free text `state` and `city`, sending codes might break it if not handled?
      // Let's modify the payload to send Names if that was the previous behavior (text inputs).

      const { stateName, cityName, ...cleanPayload } = form;

      const payload = {
        ...cleanPayload,
        state: form.stateName || form.state, // Send Name not Code
        city: form.cityName || form.city, // Send Name not Code
      };

      await api.patch(`/companies/${user.companyId}`, payload);
      alert('✅ Đã lưu thông tin công ty!');
      navigate('/onboarding/facility');
    } catch (error: any) {
      console.error('Error saving company:', error);
      alert('❌ Lỗi: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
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
              // required // Removed HTML5 validation to use custom strict validation
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              className={`w-full px-4 py-2.5 rounded-lg border-2 ${errors.name ? 'border-red-500 bg-red-50' : 'border-slate-200'} focus:border-green-500 focus:outline-none transition-colors text-black placeholder-slate-400`}
              placeholder="VD: Công ty TNHH GreenTrack Việt Nam"
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1 error-message">
                {errors.name}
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
              // required
              value={form.sector}
              onChange={(e) => {
                setForm({ ...form, sector: e.target.value });
                if (errors.sector) setErrors({ ...errors, sector: '' });
              }}
              className={`w-full px-4 py-2.5 rounded-lg border-2 ${errors.sector ? 'border-red-500 bg-red-50' : 'border-slate-200'} focus:border-green-500 focus:outline-none transition-colors text-black`}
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
            {errors.sector && (
              <p className="text-red-500 text-xs mt-1 error-message">
                {errors.sector}
              </p>
            )}
          </div>

          {/* Address Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Quốc gia
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-green-500 focus:outline-none text-black placeholder-slate-400"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Tỉnh/Thành phố <span className="text-red-500">*</span>
              </label>
              <select
                value={form.state} // Province Code
                onChange={(e) => {
                  const code = e.target.value;
                  const province = provinces.find((p) => p.code == code);
                  setForm({
                    ...form,
                    state: code,
                    stateName: province?.name || '',
                    city: '',
                    cityName: '', // Reset district when province changes
                  });
                  if (errors.state) setErrors({ ...errors, state: '' });
                }}
                className={`w-full px-4 py-2.5 rounded-lg border-2 ${errors.state ? 'border-red-500 bg-red-50' : 'border-slate-200'} focus:border-green-500 focus:outline-none text-black`}
              >
                <option value="">-- Chọn Tỉnh/Thành --</option>
                {provinces.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name}
                  </option>
                ))}
              </select>
              {errors.state && (
                <p className="text-red-500 text-xs mt-1 error-message">
                  {errors.state}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Quận/Huyện <span className="text-red-500">*</span>
              </label>
              <select
                value={form.city}
                onChange={(e) => {
                  const code = e.target.value;
                  const district = districts.find((d) => d.code == code);
                  setForm({
                    ...form,
                    city: code,
                    cityName: district?.name || '',
                  });
                  if (errors.city) setErrors({ ...errors, city: '' });
                }}
                disabled={!form.state}
                className={`w-full px-4 py-2.5 rounded-lg border-2 ${errors.city ? 'border-red-500 bg-red-50' : 'border-slate-200'} focus:border-green-500 focus:outline-none text-black disabled:bg-slate-100 disabled:cursor-not-allowed`}
              >
                <option value="">-- Chọn Quận/Huyện --</option>
                {districts.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.name}
                  </option>
                ))}
              </select>
              {errors.city && (
                <p className="text-red-500 text-xs mt-1 error-message">
                  {errors.city}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Mã bưu điện
              </label>
              <input
                type="text"
                value={form.postalCode}
                onChange={(e) => {
                  // Only allow numeric input
                  const val = e.target.value;
                  if (val === '' || /^\d+$/.test(val)) {
                    setForm({ ...form, postalCode: val });
                    if (errors.postalCode)
                      setErrors({ ...errors, postalCode: '' });
                  }
                }}
                className={`w-full px-4 py-2.5 rounded-lg border-2 ${errors.postalCode ? 'border-red-500 bg-red-50' : 'border-slate-200'} focus:border-green-500 focus:outline-none text-black placeholder-slate-400`}
                placeholder="VD: 700000"
              />
              {errors.postalCode && (
                <p className="text-red-500 text-xs mt-1 error-message">
                  {errors.postalCode}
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
              // required
              value={form.address}
              onChange={(e) => {
                setForm({ ...form, address: e.target.value });
                if (errors.address) setErrors({ ...errors, address: '' });
              }}
              rows={3}
              className={`w-full px-4 py-2.5 rounded-lg border-2 ${errors.address ? 'border-red-500 bg-red-50' : 'border-slate-200'} focus:border-green-500 focus:outline-none resize-none text-black placeholder-slate-400`}
              placeholder="VD: 123 Đường Nguyễn Huệ, Phường Bến Nghé"
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1 error-message">
                {errors.address}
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
