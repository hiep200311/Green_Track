import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Briefcase,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { companyService, Company } from '@/services/company.service';
import LoadingScreen from '@/components/ui/loading-screen';

interface FormErrors {
  address?: string;
  sector?: string;
  state?: string;
  city?: string;
}

const BasicInfoTab = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<Company | null>(null);

  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});

  // Province API state
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (user?.companyId) {
      loadCompanyData();
    }
  }, [user?.companyId]);

  const loadCompanyData = async () => {
    if (!user?.companyId) return;

    try {
      setLoading(true);
      const data = await companyService.getCompany(user.companyId);
      setCompany(data);
      setName(data.name || '');
      setSector(data.sector || '');
      setCountry(data.country || '');
      setState(data.state || '');
      setCity(data.city || '');
      setAddress(data.address || '');
      setPostalCode(data.postalCode || '');
    } catch (error) {
      console.error('Failed to load company data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Provinces
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const response = await fetch(
          'https://provinces.open-api.vn/api/?depth=2',
        );
        const data = await response.json();
        setProvinces(data);

        // If state is already set (from DB), try to find matching province to load districts
        if (state) {
          const found = data.find(
            (p: any) =>
              p.name === state ||
              state.includes(p.name) ||
              p.name.includes(state),
          );
          if (found) {
            setSelectedProvinceCode(found.code);
            setDistricts(found.districts);
          }
        }
      } catch (error) {
        console.error('Error fetching provinces:', error);
      }
    };
    fetchProvinces();
  }, [state]); // Run when state loads (initially) or when corrected

  // Update Districts when Province changes
  useEffect(() => {
    if (selectedProvinceCode) {
      const province = provinces.find((p) => p.code === selectedProvinceCode);
      if (province && province.districts) {
        setDistricts(province.districts);
      } else {
        setDistricts([]);
      }
    }
  }, [selectedProvinceCode, provinces]);

  const fieldRefs = {
    address: useRef<HTMLInputElement>(null),
    sector: useRef<HTMLInputElement>(null),
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};
    let isValid = true;

    if (!address.trim()) {
      newErrors.address = 'Địa chỉ không được để trống';
      isValid = false;
    }

    setErrors(newErrors);
    return { isValid, errors: newErrors };
  };

  const handleUpdate = async () => {
    if (!user?.companyId) return;

    const { isValid, errors: validationErrors } = validateForm();

    if (isValid) {
      const loadingToastId = toast.loading('Đang xử lý...', {
        description: 'Đang đồng bộ hóa thông tin tổ chức của bạn.',
      });

      try {
        setLoading(true);
        await companyService.updateCompany(user.companyId, {
          name,
          sector: sector || null,
          country: country || null,
          state: state || null,
          city: city || null,
          address: address || null,
          postalCode: postalCode || null,
        });

        toast.dismiss(loadingToastId);
        toast.success('Cập nhật thành công', {
          description: 'Thông tin tổ chức đã được ghi nhận trên hệ thống.',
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
        await loadCompanyData();
      } catch (error) {
        console.error('Failed to update company:', error);
        toast.dismiss(loadingToastId);
        toast.error('Cập nhật thất bại', {
          description: 'Không thể kết nối với máy chủ. Vui lòng thử lại sau.',
          icon: (
            <div className="w-10 h-10 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100/30 shadow-sm">
              <AlertCircle size={18} className="text-rose-500" />
            </div>
          ),
        });
      } finally {
        setLoading(false);
      }
    } else {
      const firstErrorKey = Object.keys(
        validationErrors,
      )[0] as keyof typeof fieldRefs;
      if (firstErrorKey && fieldRefs[firstErrorKey]) {
        fieldRefs[firstErrorKey]?.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
        fieldRefs[firstErrorKey]?.current?.focus();
      }
    }
  };

  const handleCancel = () => {
    if (company) {
      setName(company.name || '');
      setSector(company.sector || '');
      setCountry(company.country || '');
      setState(company.state || '');
      setCity(company.city || '');
      setAddress(company.address || '');
      setPostalCode(company.postalCode || '');
      setErrors({});
    }
  };

  const getInputClass = (error?: string) =>
    cn(
      'h-12 bg-white border-slate-100 rounded-xl transition-all duration-300 focus:ring-0 focus:border-slate-300 shadow-sm placeholder:text-slate-300 text-sm font-medium',
      error
        ? 'border-rose-200 bg-rose-50/20 focus:border-rose-300 pr-10'
        : 'hover:border-slate-200',
    );

  if (loading) {
    return <LoadingScreen />;
  }

  const hasChanges =
    company &&
    (name !== (company.name || '') ||
      sector !== (company.sector || '') ||
      country !== (company.country || '') ||
      state !== (company.state || '') ||
      city !== (company.city || '') ||
      address !== (company.address || '') ||
      postalCode !== (company.postalCode || ''));

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardContent className="space-y-10 p-0">
        <div className="flex items-center gap-4 p-6 bg-slate-50/50 rounded-3xl border border-slate-100/50">
          <div className="p-3 bg-white rounded-2xl shadow-sm text-slate-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
              Cấp độ bảo mật
            </p>
            <p className="text-sm font-bold text-slate-900">
              Thông tin tổ chức được mã hóa & xác thực pháp lý
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-2">
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
              Hồ sơ tổ chức
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              Các thông tin cơ bản dùng để định danh doanh nghiệp trên báo cáo
              KNK chính thức.
            </p>
          </div>

          <div className="lg:col-span-8 grid gap-6 grid-cols-1 sm:grid-cols-2">
            {/* Company Name */}
            <div className="space-y-2 sm:col-span-2">
              <Label
                htmlFor="name"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Tên pháp nhân chính thức
              </Label>
              <div className="relative">
                <Input
                  id="name"
                  value={name}
                  disabled
                  className="h-12 bg-slate-50 text-slate-400 border-slate-100 rounded-xl border-dashed cursor-not-allowed font-bold"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <ShieldCheck className="w-4 h-4 text-slate-200" />
                </div>
              </div>
              <p className="text-[9px] text-slate-300 font-medium italic ml-1">
                * Tên pháp nhân chỉ có thể thay đổi thông qua yêu cầu hỗ trợ hệ
                thống.
              </p>
            </div>

            {/* Sector */}
            <div className="space-y-2">
              <Label
                htmlFor="sector"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Lĩnh vực kinh doanh
              </Label>
              <div className="relative">
                <Input
                  ref={fieldRefs.sector}
                  id="sector"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="Ví dụ: Sản xuất năng lượng"
                  className={getInputClass(errors.sector)}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-200">
                  <Briefcase className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Country */}
            <div className="space-y-2">
              <Label
                htmlFor="country"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Quốc gia cư trú
              </Label>
              <Input
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Ví dụ: Việt Nam"
                className={getInputClass()}
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-50" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-2">
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
              Địa chỉ trụ sở
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              Thông tin liên lạc và địa lý của trụ sở chính để xác định hệ số
              phát thải vùng.
            </p>
          </div>

          <div className="lg:col-span-8 grid gap-6 grid-cols-1 sm:grid-cols-2">
            {/* State/Province */}
            <div className="space-y-2">
              <Label
                htmlFor="state"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Tỉnh / Thành phố
              </Label>
              <div className="relative">
                <select
                  id="state"
                  className={cn(
                    'w-full h-12 px-3 py-2 bg-white border border-slate-100 rounded-xl text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-300 transition-all appearance-none cursor-pointer',
                    errors.state
                      ? 'border-rose-200 bg-rose-50/20'
                      : 'hover:border-slate-200',
                  )}
                  value={selectedProvinceCode || ''}
                  onChange={(e) => {
                    const code = Number(e.target.value);
                    setSelectedProvinceCode(code);
                    const p = provinces.find((prov) => prov.code === code);
                    setState(p ? p.name : '');
                    setCity(''); // Reset district when province changes
                  }}
                >
                  <option value="">-- Chọn Tỉnh/Thành --</option>
                  {provinces.map((p: any) => (
                    <option key={p.code} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* City/District */}
            <div className="space-y-2">
              <Label
                htmlFor="city"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Quận / Huyện
              </Label>
              <div className="relative">
                <select
                  id="city"
                  className={cn(
                    'w-full h-12 px-3 py-2 bg-white border border-slate-100 rounded-xl text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-300 transition-all appearance-none cursor-pointer disabled:bg-slate-50 disabled:text-slate-300',
                    errors.city
                      ? 'border-rose-200 bg-rose-50/20'
                      : 'hover:border-slate-200',
                  )}
                  value={city || ''}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={!selectedProvinceCode}
                >
                  <option value="">-- Chọn Quận/Huyện --</option>
                  {districts.map((d: any) => (
                    <option key={d.code} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2 sm:col-span-2">
              <Label
                htmlFor="address"
                className={cn(
                  'text-[10px] font-black uppercase tracking-widest ml-1',
                  errors.address ? 'text-rose-500' : 'text-slate-400',
                )}
              >
                Địa chỉ chi tiết <span className="text-rose-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  ref={fieldRefs.address}
                  id="address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address)
                      setErrors({ ...errors, address: undefined });
                  }}
                  placeholder="Số nhà, tên đường, tòa nhà..."
                  className={getInputClass(errors.address)}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-200">
                  <MapPin className="w-4 h-4" />
                </div>
                {errors.address && (
                  <div className="absolute right-10 top-1/2 -translate-y-1/2 text-rose-500">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                )}
              </div>
              {errors.address && (
                <p className="text-[10px] text-rose-500 font-bold uppercase tracking-tight mt-1 ml-1">
                  {errors.address}
                </p>
              )}
            </div>

            {/* Postal Code */}
            <div className="space-y-2">
              <Label
                htmlFor="postalCode"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Mã bưu chính (Zip Code)
              </Label>
              <Input
                id="postalCode"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="Ví dụ: 700000"
                className={getInputClass()}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-10 border-t border-slate-50">
          <Button
            variant="ghost"
            className="h-12 px-8 font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-900 transition-colors"
            onClick={handleCancel}
            disabled={!hasChanges}
          >
            Hủy thay đổi
          </Button>
          <Button
            className="bg-slate-900 hover:bg-black text-white h-12 px-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-slate-200 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-30"
            onClick={handleUpdate}
            disabled={!hasChanges}
          >
            Đồng bộ dữ liệu
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default BasicInfoTab;
