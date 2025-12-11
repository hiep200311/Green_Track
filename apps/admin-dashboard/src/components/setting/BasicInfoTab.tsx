import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Upload, AlertCircle, Lock } from 'lucide-react';
import { useCompany } from '@/contexts/CompanyContext';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  website?: string;
  employees?: string;
  address?: string;
  taxId?: string;
}

const BasicInfoTab = () => {
  const {
    companyName,
    setCompanyName,
    logo: contextLogo,
    setLogo: setContextLogo,
    industry: ctxIndustry,
    setIndustry: setCtxIndustry,
    contactEmail: ctxEmail,
    setContactEmail: setCtxEmail,
    phone: ctxPhone,
    setPhone: setCtxPhone,
    address: ctxAddress,
    setAddress: setCtxAddress,
    employees: ctxEmployees,
    setEmployees: setCtxEmployees,
    website: ctxWebsite,
    setWebsite: setCtxWebsite,
    taxId: ctxTaxId,
    setTaxId: setCtxTaxId,
    unitSystem: ctxUnitSystem,
    setUnitSystem: setCtxUnitSystem,
    description: ctxDescription,
    setDescription: setCtxDescription,
  } = useCompany();

  const [name, setName] = useState(companyName);
  const [address, setAddress] = useState(ctxAddress);
  const [employees, setEmployees] = useState(ctxEmployees);
  const [unitSystem, setUnitSystem] = useState(ctxUnitSystem);
  const [website, setWebsite] = useState(ctxWebsite);
  const [taxId, setTaxId] = useState(ctxTaxId);
  const [industry, setIndustry] = useState(ctxIndustry);
  const [phone, setPhone] = useState(ctxPhone);
  const [email, setEmail] = useState(ctxEmail);
  const [description, setDescription] = useState(ctxDescription);
  const [logo, setLogo] = useState<string | null>(contextLogo);

  const [errors, setErrors] = useState<FormErrors>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with context if context updates (e.g. initial load)
  useEffect(() => {
    setName(companyName);
    setLogo(contextLogo);
    setAddress(ctxAddress);
    setEmployees(ctxEmployees);
    setUnitSystem(ctxUnitSystem);
    setWebsite(ctxWebsite);
    setTaxId(ctxTaxId);
    setIndustry(ctxIndustry);
    setPhone(ctxPhone);
    setEmail(ctxEmail);
    setDescription(ctxDescription);
  }, [
    companyName,
    contextLogo,
    ctxAddress,
    ctxEmployees,
    ctxUnitSystem,
    ctxWebsite,
    ctxTaxId,
    ctxIndustry,
    ctxPhone,
    ctxEmail,
    ctxDescription,
  ]);

  // Refs for auto-scrolling
  const fieldRefs = {
    email: useRef<HTMLInputElement>(null),
    phone: useRef<HTMLInputElement>(null),
    address: useRef<HTMLInputElement>(null),
    employees: useRef<HTMLInputElement>(null),
    website: useRef<HTMLInputElement>(null),
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};
    let isValid = true;

    // Name is read-only, so no need to validate user input here.

    if (!address.trim()) {
      newErrors.address = 'Địa chỉ không được để trống';
      isValid = false;
    }

    if (!email.trim()) {
      newErrors.email = 'Email không được để trống';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Email không đúng định dạng';
      isValid = false;
    }

    if (!phone.trim()) {
      newErrors.phone = 'Số điện thoại không được để trống';
      isValid = false;
    } else if (!/^(0|\+84)\d{9,10}$/.test(phone)) {
      newErrors.phone = 'Số điện thoại không hợp lệ';
      isValid = false;
    }

    if (
      website &&
      !/^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/.test(
        website,
      )
    ) {
      newErrors.website = 'URL không hợp lệ';
      isValid = false;
    }

    if (employees && !/^\d+$/.test(employees)) {
      newErrors.employees = 'Phải là số';
      isValid = false;
    }

    setErrors(newErrors);
    return { isValid, errors: newErrors };
  };

  const handleUpdate = () => {
    const { isValid, errors: validationErrors } = validateForm();

    if (isValid) {
      // Save back to context
      // Note: Name, TaxID, UnitSystem are NOT updated here as they are read-only
      if (logo) setContextLogo(logo);
      setCtxAddress(address);
      setCtxEmployees(employees);
      setCtxWebsite(website);
      setCtxIndustry(industry);
      setCtxPhone(phone);
      setCtxEmail(email);
      setCtxDescription(description);

      // Simulating API call
      setTimeout(() => alert('Cập nhật thông tin thành công!'), 100);
    } else {
      // Find the first error and scroll to it
      const firstErrorKey = Object.keys(
        validationErrors,
      )[0] as keyof typeof fieldRefs;
      if (firstErrorKey && fieldRefs[firstErrorKey]) {
        const element = fieldRefs[firstErrorKey].current;
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        }
      }
    }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setLogo(imageUrl);
    }
  };

  const getInputClass = (error?: string) =>
    cn(
      'h-11 transition-all',
      error
        ? 'border-red-500 focus-visible:ring-red-500 bg-red-50/50 pr-10'
        : 'focus-visible:ring-emerald-500',
    );

  return (
    <Card className="border-none shadow-none">
      <CardContent className="space-y-8 p-0">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-32 w-32 border-2 border-dashed border-slate-200">
              <AvatarImage
                src={logo || '/placeholder-logo.png'}
                alt="Company Logo"
                className="object-cover"
              />
              <AvatarFallback className="bg-slate-50 text-slate-400">
                Logo
              </AvatarFallback>
            </Avatar>
            <div className="text-center space-y-2">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleLogoUpload}
              />
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" /> Tải lên logo
              </Button>
              <p className="text-xs text-muted-foreground">
                Tối đa 2MB (.png, .jpg)
              </p>
            </div>
          </div>

          <div className="flex-1 w-full space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Company Name - Read Only */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="name"
                    className="text-sm font-semibold text-slate-500"
                  >
                    Tên doanh nghiệp
                  </Label>
                  <TooltipProvider>
                    <Tooltip delayDuration={300}>
                      <TooltipTrigger asChild>
                        <Lock className="h-3 w-3 text-slate-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Thông tin pháp lý này không thể tự thay đổi.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <div className="relative">
                  <Input
                    id="name"
                    value={name}
                    disabled
                    className="h-11 bg-slate-50 text-slate-500 border-slate-200 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Industry */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="industry" className="text-sm font-semibold">
                    Lĩnh vực hoạt động
                  </Label>
                </div>
                <div className="relative">
                  <Input
                    id="industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="h-11 focus-visible:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className={cn(
                    'text-sm font-semibold',
                    errors.email && 'text-red-500',
                  )}
                >
                  Email liên hệ <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    ref={fieldRefs.email}
                    id="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email)
                        setErrors({ ...errors, email: undefined });
                    }}
                    className={getInputClass(errors.email)}
                  />
                  {errors.email && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none">
                      <AlertCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {errors.email && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label
                  htmlFor="phone"
                  className={cn(
                    'text-sm font-semibold',
                    errors.phone && 'text-red-500',
                  )}
                >
                  Số điện thoại <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    ref={fieldRefs.phone}
                    id="phone"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone)
                        setErrors({ ...errors, phone: undefined });
                    }}
                    className={getInputClass(errors.phone)}
                  />
                  {errors.phone && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none">
                      <AlertCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {errors.phone && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            Thông tin chi tiết
          </h3>
          <div className="grid gap-6 md:grid-cols-2">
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

            {/* Employees */}
            <div className="space-y-2">
              <Label
                htmlFor="employees"
                className={cn(
                  'text-sm font-semibold',
                  errors.employees && 'text-red-500',
                )}
              >
                Số nhân viên
              </Label>
              <div className="relative">
                <Input
                  ref={fieldRefs.employees}
                  id="employees"
                  value={employees}
                  onChange={(e) => setEmployees(e.target.value)}
                  className={getInputClass(errors.employees)}
                />
                {errors.employees && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                )}
              </div>
              {errors.employees && (
                <p className="text-xs text-red-500 font-medium mt-1">
                  {errors.employees}
                </p>
              )}
            </div>

            {/* Website */}
            <div className="space-y-2">
              <Label
                htmlFor="website"
                className={cn(
                  'text-sm font-semibold',
                  errors.website && 'text-red-500',
                )}
              >
                Website
              </Label>
              <div className="relative">
                <Input
                  ref={fieldRefs.website}
                  id="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className={getInputClass(errors.website)}
                />
                {errors.website && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                )}
              </div>
              {errors.website && (
                <p className="text-xs text-red-500 font-medium mt-1">
                  {errors.website}
                </p>
              )}
            </div>

            {/* Tax ID - Read Only */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="taxId"
                  className="text-sm font-semibold text-slate-500"
                >
                  Mã số thuế
                </Label>
                <TooltipProvider>
                  <Tooltip delayDuration={300}>
                    <TooltipTrigger asChild>
                      <Lock className="h-3 w-3 text-slate-400" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Thông tin pháp lý này không thể tự thay đổi.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input
                id="taxId"
                value={taxId}
                disabled
                className="h-11 bg-slate-50 text-slate-500 border-slate-200 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t pt-8">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Cấu hình hệ thống
              </h3>
              <TooltipProvider>
                <Tooltip delayDuration={300}>
                  <TooltipTrigger asChild>
                    <Lock className="h-4 w-4 text-slate-400" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Hệ thống đo lường không thể thay đổi sau khi khởi tạo dự
                      án.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Chọn hệ thống đơn vị đo lường cơ sở.
            </p>
          </div>
          <RadioGroup value={unitSystem} disabled className="space-y-3 mt-2">
            {[
              { id: 'default', label: 'Hệ đo lường mặc định' },
              { id: 'si', label: 'Hệ đo lường quốc tế (SI)' },
              { id: 'uk', label: 'Hệ đo lường Anh' },
              { id: 'us', label: 'Hệ đo lường Mỹ' },
            ].map((sys) => (
              <div
                key={sys.id}
                className="flex items-center space-x-3 opacity-70"
              >
                <RadioGroupItem value={sys.id} id={sys.id} />
                <Label
                  htmlFor={sys.id}
                  className="font-normal text-base cursor-not-allowed"
                >
                  {sys.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          {/* Added reset handler just to restore from context if needed, but keeping it simple */}
          <Button
            variant="outline"
            className="h-10 px-6"
            onClick={() => {
              // Reset to context values
              setCtxAddress(address);
              // reset errors
              setErrors({});
            }}
          >
            Hủy
          </Button>
          <Button
            className="bg-[#0F172A] hover:bg-[#1E293B] h-10 px-6"
            onClick={handleUpdate}
          >
            Cập nhật
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default BasicInfoTab;
