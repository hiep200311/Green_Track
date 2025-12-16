import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { companyService, Company } from '@/services/company.service';
import LoadingScreen from '@/components/ui/loading-screen';

interface FormErrors {
  address?: string;
  sector?: string;
}

const BasicInfoTab = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<Company | null>(null);
  
  // Form fields - only use fields that exist in Company table
  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});

  // Load company data on mount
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

  // Refs for auto-scrolling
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
        alert('Cập nhật thông tin thành công!');
        await loadCompanyData();
      } catch (error) {
        console.error('Failed to update company:', error);
        alert('Lỗi khi cập nhật thông tin!');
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
      'h-11 transition-all',
      error
        ? 'border-red-500 focus-visible:ring-red-500 bg-red-50/50 pr-10'
        : 'focus-visible:ring-emerald-500',
    );

  if (loading) {
    return <LoadingScreen />;
  }

  const hasChanges = company && (
    name !== (company.name || '') ||
    sector !== (company.sector || '') ||
    country !== (company.country || '') ||
    state !== (company.state || '') ||
    city !== (company.city || '') ||
    address !== (company.address || '') ||
    postalCode !== (company.postalCode || '')
  );

  return (
    <Card className="border-none shadow-none">
      <CardContent className="space-y-8 p-0">
        <div className="text-sm text-muted-foreground mb-4">
          Quản lý thông tin cơ bản của công ty.
        </div>

        <div className="border-t pt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            Thông tin công ty
          </h3>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Company Name - Read Only */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="name" className="text-sm font-semibold text-slate-500">
                Tên công ty
              </Label>
              <Input
                id="name"
                value={name}
                disabled
                className="h-11 bg-slate-50 text-slate-500 border-slate-200 cursor-not-allowed"
              />
            </div>

            {/* Sector */}
            <div className="space-y-2">
              <Label htmlFor="sector" className="text-sm font-semibold">
                Lĩnh vực
              </Label>
              <Input
                ref={fieldRefs.sector}
                id="sector"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="Ví dụ: Năng lượng tái tạo"
                className={getInputClass(errors.sector)}
              />
            </div>

            {/* Country */}
            <div className="space-y-2">
              <Label htmlFor="country" className="text-sm font-semibold">
                Quốc gia
              </Label>
              <Input
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Ví dụ: Việt Nam"
                className="h-11"
              />
            </div>

            {/* State/Province */}
            <div className="space-y-2">
              <Label htmlFor="state" className="text-sm font-semibold">
                Tỉnh/Thành phố
              </Label>
              <Input
                id="state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Ví dụ: TP. Hồ Chí Minh"
                className="h-11"
              />
            </div>

            {/* City/District */}
            <div className="space-y-2">
              <Label htmlFor="city" className="text-sm font-semibold">
                Quận/Huyện
              </Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ví dụ: Quận 1"
                className="h-11"
              />
            </div>

            {/* Address */}
            <div className="space-y-2 md:col-span-2">
              <Label
                htmlFor="address"
                className={cn(
                  'text-sm font-semibold',
                  errors.address && 'text-red-500',
                )}
              >
                Địa chỉ <span className="text-red-500">*</span>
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
                  placeholder="Địa chỉ chi tiết"
                  className={getInputClass(errors.address)}
                />
                {errors.address && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                )}
              </div>
              {errors.address && (
                <p className="text-xs text-red-500 font-medium mt-1">
                  {errors.address}
                </p>
              )}
            </div>

            {/* Postal Code */}
            <div className="space-y-2">
              <Label htmlFor="postalCode" className="text-sm font-semibold">
                Mã bưu chính
              </Label>
              <Input
                id="postalCode"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="Ví dụ: 700000"
                className="h-11"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button
            variant="outline"
            className="h-10 px-6"
            onClick={handleCancel}
            disabled={!hasChanges}
          >
            Hủy
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700 h-10 px-6"
            onClick={handleUpdate}
            disabled={!hasChanges}
          >
            Cập nhật
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default BasicInfoTab;
