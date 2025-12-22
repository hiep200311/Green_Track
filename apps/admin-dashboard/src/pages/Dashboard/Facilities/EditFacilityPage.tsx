import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api } from '../../../services/api';
import { toast } from 'sonner';

interface LegalRepresentative {
  id?: string;
  fullName: string;
  dateOfBirth?: string;
  nationality?: string;
  positionTitle?: string;
  contactAddress?: string;
  phone?: string;
  googleEmail?: string;
}

interface Facility {
  id: string;
  name: string;
  capacity: string;
  address: string;
  businessLicense: string;
  legalRepresentatives?: LegalRepresentative[];
}

const InputField: React.FC<any> = ({
  label,
  required = false,
  className = '',
  ...props
}) => (
  <div className={`w-full ${className}`}>
    {label && (
      <label className="block text-sm font-semibold text-slate-900 mb-1.5">
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </label>
    )}
    <input
      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 shadow-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-600"
      {...props}
    />
  </div>
);

const EditFacilityPage: React.FC = () => {
  const navigate = useNavigate();
  const { facilityId } = useParams<{ facilityId?: string }>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [facility, setFacility] = useState<Facility>({
    id: '',
    name: '',
    capacity: '',
    address: '',
    businessLicense: '',
    legalRepresentatives: [],
  });

  const [legalRep, setLegalRep] = useState<LegalRepresentative>({
    fullName: '',
    dateOfBirth: '',
    nationality: 'Việt Nam',
    positionTitle: '',
    contactAddress: '',
    phone: '',
    googleEmail: '',
  });

  // Fetch facility data
  useEffect(() => {
    if (facilityId) {
      fetchFacility();
    }
  }, [facilityId]);

  const fetchFacility = async () => {
    if (!facilityId) {
      setError('Không tìm thấy ID cơ sở');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/facilities/${facilityId}`);
      const facilityData = response.data;
      setFacility(facilityData);

      // Load first legal representative if exists
      if (
        facilityData.legalRepresentatives &&
        facilityData.legalRepresentatives.length > 0
      ) {
        setLegalRep(facilityData.legalRepresentatives[0]);
      }

      setError(null);
    } catch (err: any) {
      console.error('Error fetching facility:', err);
      setError('Không thể tải dữ liệu cơ sở');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validate
    if (!facility.name.trim()) {
      toast.error('Thông tin thiếu', {
        description: 'Tên cơ sở là bắt buộc.',
        icon: <AlertCircle size={18} className="text-rose-500" />,
        className: 'rounded-2xl border-0 shadow-lg p-6 bg-white',
      });
      return;
    }
    if (!legalRep.fullName.trim()) {
      toast.error('Thông tin thiếu', {
        description: 'Họ tên đại diện pháp luật là bắt buộc.',
        icon: <AlertCircle size={18} className="text-rose-500" />,
        className: 'rounded-2xl border-0 shadow-lg p-6 bg-white',
      });
      return;
    }

    let loadingToastId: string | number | undefined;
    try {
      setSaving(true);
      loadingToastId = toast.loading('Đang xử lý...', {
        description: 'Hệ thống đang lưu trữ thông tin cơ sở.',
      });

      // Update facility
      await api.put(`/facilities/${facility.id}`, {
        name: facility.name,
        capacity: facility.capacity,
        address: facility.address,
        businessLicense: facility.businessLicense,
      });

      // Update legal representative (delete old, create new)
      const firstLegalRep = facility.legalRepresentatives?.[0];
      if (firstLegalRep?.id) {
        await api.delete(`/legal-representatives/${firstLegalRep.id}`);
      }

      await api.post('/legal-representatives', {
        facilityId: facility.id,
        fullName: legalRep.fullName,
        dateOfBirth: legalRep.dateOfBirth || undefined,
        nationality: legalRep.nationality,
        positionTitle: legalRep.positionTitle,
        contactAddress: legalRep.contactAddress,
        phone: legalRep.phone,
        email: legalRep.googleEmail,
      });

      toast.dismiss(loadingToastId);

      toast.success('Hành động hoàn tất', {
        description: 'Thông tin cơ sở đã được đồng bộ hóa thành công.',
        icon: (
          <div className="w-11 h-11 bg-emerald-50 rounded-[1.25rem] flex items-center justify-center border border-emerald-100/30 shadow-sm shrink-0">
            <CheckCircle2
              className="text-emerald-600"
              size={22}
              strokeWidth={2.5}
            />
          </div>
        ),
      });

      setTimeout(() => navigate('/facilities'), 1000);
    } catch (error) {
      console.error('Update failed', error);
      toast.dismiss(loadingToastId);
      toast.error('Phát hiện lỗi', {
        description: 'Đã xảy ra sự cố trong quá trình đồng bộ hóa dữ liệu.',
        icon: (
          <div className="w-11 h-11 bg-rose-50 rounded-[1.25rem] flex items-center justify-center border border-rose-100/30 shadow-sm shrink-0">
            <AlertCircle size={20} className="text-rose-500" />
          </div>
        ),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 space-y-4 p-3 sm:p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm rounded-lg mb-6">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/facilities')}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} className="text-slate-600" />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-800">
                  Cập nhật Thông tin Cơ sở
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Chỉ cập nhật thông tin cơ sở và đại diện pháp luật
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-slate-900 font-medium">Đang tải dữ liệu...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <p className="text-red-900 font-semibold">❌ {error}</p>
          <button
            onClick={() => navigate('/facilities')}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Quay lại
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* --- FACILITY INFO --- */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center gap-3">
              <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
                <Building2 size={20} strokeWidth={2.5} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight">
                Thông tin Cơ sở
              </h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Tên cơ sở"
                  required
                  value={facility.name}
                  onChange={(e: any) =>
                    setFacility({ ...facility, name: e.target.value })
                  }
                  placeholder="Nhập tên cơ sở"
                />
                <InputField
                  label="Công suất"
                  value={facility.capacity}
                  onChange={(e: any) =>
                    setFacility({ ...facility, capacity: e.target.value })
                  }
                  placeholder="Nhập công suất"
                />
              </div>
              <InputField
                label="Địa chỉ"
                value={facility.address}
                onChange={(e: any) =>
                  setFacility({ ...facility, address: e.target.value })
                }
                placeholder="Nhập địa chỉ"
              />
              <InputField
                label="Giấy phép kinh doanh"
                value={facility.businessLicense}
                onChange={(e: any) =>
                  setFacility({ ...facility, businessLicense: e.target.value })
                }
                placeholder="Nhập giấy phép kinh doanh"
              />
            </div>
          </div>

          {/* --- LEGAL REPRESENTATIVE --- */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center gap-3">
              <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
                <Calendar size={20} strokeWidth={2.5} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight">
                Đại diện Pháp luật
              </h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Họ và tên"
                  required
                  value={legalRep.fullName}
                  onChange={(e: any) =>
                    setLegalRep({ ...legalRep, fullName: e.target.value })
                  }
                  placeholder="Nhập họ và tên"
                />
                <InputField
                  label="Ngày sinh"
                  type="date"
                  value={legalRep.dateOfBirth}
                  onChange={(e: any) =>
                    setLegalRep({ ...legalRep, dateOfBirth: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Quốc tịch"
                  value={legalRep.nationality}
                  onChange={(e: any) =>
                    setLegalRep({ ...legalRep, nationality: e.target.value })
                  }
                  placeholder="Nhập quốc tịch"
                />
                <InputField
                  label="Chức danh"
                  value={legalRep.positionTitle}
                  onChange={(e: any) =>
                    setLegalRep({ ...legalRep, positionTitle: e.target.value })
                  }
                  placeholder="Nhập chức danh"
                />
              </div>
              <InputField
                label="Địa chỉ liên lạc"
                value={legalRep.contactAddress}
                onChange={(e: any) =>
                  setLegalRep({ ...legalRep, contactAddress: e.target.value })
                }
                placeholder="Nhập địa chỉ liên lạc"
              />
              {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Điện thoại"
                  type="tel"
                  value={legalRep.phone}
                  onChange={(e: any) =>
                    setLegalRep({ ...legalRep, phone: e.target.value })
                  }
                  placeholder="Nhập điện thoại"
                />
                <InputField
                  label="Email"
                  type="email"
                  value={legalRep.email}
                  onChange={(e: any) =>
                    setLegalRep({ ...legalRep, email: e.target.value })
                  }
                  placeholder="Nhập email"
                />
              </div> */}
            </div>
          </div>

          {/* --- ACTIONS --- */}
          <div className="flex items-center justify-between gap-3 bg-white p-6 rounded-xl border border-slate-200">
            <button
              onClick={() => navigate('/facilities')}
              className="px-6 py-2 border border-slate-300 text-slate-900 font-medium rounded-lg hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default EditFacilityPage;
