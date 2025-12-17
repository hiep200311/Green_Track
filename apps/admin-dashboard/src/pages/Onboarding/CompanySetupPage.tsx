import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, Globe, Briefcase, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline', size?: 'md' | 'lg' }> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const base = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none disabled:opacity-50';
  const variants = {
    primary: 'bg-green-600 text-white hover:bg-green-700 shadow-md',
    outline: 'border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
  };
  const sizes = { md: 'h-11 px-5 text-sm', lg: 'h-12 px-8 text-base' };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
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
  const [form, setForm] = useState({
    name: '',
    sector: '',
    country: 'Việt Nam',
    state: '',
    city: '',
    address: '',
    postalCode: '',
    emissionCategories: EMISSION_CATEGORIES.map(cat => ({
      categoryCode: cat.code,
      scope: cat.scope,
      isEnabled: true
    }))
  });

  const handleToggleCategory = (code: string) => {
    setForm(prev => ({
      ...prev,
      emissionCategories: prev.emissionCategories.map(cat =>
        cat.categoryCode === code ? { ...cat, isEnabled: !cat.isEnabled } : cat
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.companyId) {
      alert('❌ Không tìm thấy thông tin công ty');
      return;
    }

    try {
      setLoading(true);
      await api.patch(`/companies/${user.companyId}`, form);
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
          <p className="text-green-100 text-sm">Bước 1/2: Vui lòng cung cấp thông tin cơ bản về công ty của bạn</p>
        </div>

        {/* Progress Bar */}
        <div className="px-8 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">1</div>
              <span className="font-medium text-black">Thông tin công ty</span>
            </div>
            <div className="flex-1 h-0.5 bg-slate-200"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-200 text-black flex items-center justify-center font-bold text-sm">2</div>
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
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-green-500 focus:outline-none transition-colors text-black placeholder-slate-400"
              placeholder="VD: Công ty TNHH GreenTrack Việt Nam"
            />
          </div>

          {/* Sector */}
          <div>
            <label className="text-sm font-semibold text-black mb-2 flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Lĩnh vực hoạt động <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={form.sector}
              onChange={(e) => setForm({ ...form, sector: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-green-500 focus:outline-none transition-colors text-black"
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
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-green-500 focus:outline-none text-black placeholder-slate-400"
                placeholder="VD: Hồ Chí Minh"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Quận/Huyện
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-green-500 focus:outline-none text-black placeholder-slate-400"
                placeholder="VD: Quận 1"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Mã bưu điện
              </label>
              <input
                type="text"
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-green-500 focus:outline-none text-black placeholder-slate-400"
                placeholder="VD: 700000"
              />
            </div>
          </div>

          {/* Full Address */}
          <div>
            <label className="text-sm font-semibold text-black mb-2 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Địa chỉ chi tiết <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-green-500 focus:outline-none resize-none text-black placeholder-slate-400"
              placeholder="VD: 123 Đường Nguyễn Huệ, Phường Bến Nghé"
            />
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
                const isEnabled = form.emissionCategories.find(c => c.categoryCode === cat.code)?.isEnabled ?? true;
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
                      <div className="font-semibold text-black">{cat.label}</div>
                      <div className="text-xs text-black">{cat.scope}</div>
                    </div>
                    {isEnabled && <CheckCircle2 className="h-5 w-5 text-green-600" />}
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
