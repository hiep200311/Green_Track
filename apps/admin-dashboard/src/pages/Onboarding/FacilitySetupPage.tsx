import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Factory, MapPin, User, FileText, CheckCircle2 } from 'lucide-react';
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

const FacilitySetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    capacity: '',
    address: '',
    businessLicense: '',
    repName: '',
    repDateOfBirth: '',
    repNationality: 'Việt Nam',
    repPosition: '',
    repPhone: '',
    repEmail: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.companyId) {
      alert('❌ Không tìm thấy thông tin công ty');
      return;
    }

    try {
      setLoading(true);
      
      // Create facility with legal representative
      const facilityData = {
        companyId: user.companyId,
        name: form.name,
        capacity: form.capacity,
        address: form.address,
        businessLicense: form.businessLicense,
        legalRepresentatives: form.repName ? [{
          fullName: form.repName,
          dateOfBirth: form.repDateOfBirth || undefined,
          nationality: form.repNationality,
          positionTitle: form.repPosition,
          phone: form.repPhone,
          email: form.repEmail
        }] : []
      };

      await api.post('/facilities/with-details', facilityData);
      
      alert('✅ Hoàn tất thiết lập! Chào mừng bạn đến với GreenTrack.');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error creating facility:', error);
      alert('❌ Lỗi: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-6">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-lg">
              <Factory className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold">Thêm Cơ sở đầu tiên</h1>
          </div>
          <p className="text-blue-100 text-sm">Bước 2/2: Thông tin về cơ sở sản xuất hoặc địa điểm kinh doanh</p>
        </div>

        {/* Progress Bar */}
        <div className="px-8 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <span className="font-medium text-slate-500">Thông tin công ty</span>
            </div>
            <div className="flex-1 h-0.5 bg-green-600"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">2</div>
              <span className="font-medium text-slate-900">Cơ sở đầu tiên</span>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Facility Info Section */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Factory className="h-5 w-5 text-blue-600" />
              Thông tin Cơ sở
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Tên cơ sở <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none transition-colors"
                  placeholder="VD: Nhà máy sản xuất Bình Dương"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Công suất thiết kế <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                  placeholder="VD: 10,000 tấn/năm"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Địa chỉ cơ sở <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none resize-none"
                  placeholder="VD: Khu công nghiệp VSIP, Đường số 1, Bình Dương"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Số Giấy phép kinh doanh
                </label>
                <input
                  type="text"
                  value={form.businessLicense}
                  onChange={(e) => setForm({ ...form, businessLicense: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                  placeholder="VD: 0123456789"
                />
              </div>
            </div>
          </div>

          {/* Legal Representative Section */}
          <div className="border-t-2 border-slate-100 pt-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              Đại diện pháp luật
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Thông tin này có thể được cập nhật sau
            </p>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    value={form.repName}
                    onChange={(e) => setForm({ ...form, repName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                    placeholder="VD: Nguyễn Văn A"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Ngày sinh
                  </label>
                  <input
                    type="date"
                    value={form.repDateOfBirth}
                    onChange={(e) => setForm({ ...form, repDateOfBirth: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Quốc tịch
                  </label>
                  <input
                    type="text"
                    value={form.repNationality}
                    onChange={(e) => setForm({ ...form, repNationality: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Chức vụ
                  </label>
                  <input
                    type="text"
                    value={form.repPosition}
                    onChange={(e) => setForm({ ...form, repPosition: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                    placeholder="VD: Giám đốc"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={form.repPhone}
                    onChange={(e) => setForm({ ...form, repPhone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                    placeholder="VD: 0912345678"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.repEmail}
                    onChange={(e) => setForm({ ...form, repEmail: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:outline-none"
                    placeholder="VD: nguyenvana@company.com"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6 border-t-2 border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => navigate('/onboarding/company')}
              className="gap-2"
            >
              ← Quay lại
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="gap-2"
            >
              {loading ? 'Đang tạo...' : 'Hoàn tất'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FacilitySetupPage;
