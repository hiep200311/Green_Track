import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Upload } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useCompany } from "@/contexts/CompanyContext";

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
  } = useCompany();
  const [name, setName] = useState(companyName);
  const [address, setAddress] = useState("317 QL20, Liên Đầm, Di Linh");
  const [employees, setEmployees] = useState("");
  const [unitSystem, setUnitSystem] = useState("default");
  const [website, setWebsite] = useState("https://greentrack.vn");
  const [taxId, setTaxId] = useState("");
  const [industry, setIndustry] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState<string | null>(contextLogo);
  const [errors, setErrors] = useState<FormErrors>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(companyName);
    setLogo(contextLogo);
  }, [companyName, contextLogo]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    // Required fields
    if (!name.trim()) {
      newErrors.name = "Tên doanh nghiệp không được để trống";
      isValid = false;
    }

    if (!address.trim()) {
      newErrors.address = "Địa chỉ không được để trống";
      isValid = false;
    }

    if (!email.trim()) {
      newErrors.email = "Email không được để trống";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Email không đúng định dạng";
      isValid = false;
    }

    if (!phone.trim()) {
      newErrors.phone = "Số điện thoại không được để trống";
      isValid = false;
    } else if (!/^(0|\+84)\d{9,10}$/.test(phone)) {
      newErrors.phone = "Số điện thoại không hợp lệ (VD: 0912345678)";
      isValid = false;
    }

    // Optional fields with format validation
    if (
      website &&
      !/^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/.test(
        website
      )
    ) {
      newErrors.website = "Website không đúng định dạng URL";
      isValid = false;
    }

    if (employees && !/^\d+$/.test(employees)) {
      newErrors.employees = "Số nhân viên phải là số";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleUpdate = () => {
    if (validateForm()) {
      console.log("Updating settings:", {
        name,
        address,
        employees,
        unitSystem,
        website,
        taxId,
        industry,
        phone,
        email,
        description,
        logo,
      });
      setCompanyName(name);
      if (logo) setContextLogo(logo);
      alert("Cập nhật thành công!");
    } else {
      alert("Vui lòng kiểm tra lại thông tin!");
    }
  };

  const handleCancel = () => {
    setName(companyName);
    setAddress("317 QL20, Liên Đầm, Di Linh");
    setEmployees("");
    setUnitSystem("default");
    setWebsite("https://greentrack.vn");
    setTaxId("");
    setIndustry("");
    setPhone("");
    setEmail("");
    setDescription("");
    setLogo(contextLogo);
    setErrors({});
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setLogo(imageUrl);
      setContextLogo(imageUrl);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="border-none shadow-none">
      <CardContent className="space-y-8 p-0">
        {/* Header Section with Logo and Company Name */}
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-32 w-32 border-2 border-dashed border-gray-300">
              <AvatarImage
                src={logo || "/placeholder-logo.png"}
                alt="Company Logo"
              />
              <AvatarFallback className="bg-gray-50 text-gray-400 text-xl">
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
                onClick={triggerFileInput}
              >
                <Upload className="h-4 w-4" />
                Tải lên logo
              </Button>
              <p className="text-xs text-muted-foreground max-w-[200px]">
                Định dạng: .jpg, .png. Tối đa 2MB.
              </p>
            </div>
          </div>

          <div className="flex-1 w-full space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="name" className="text-base font-semibold">
                  Tên doanh nghiệp <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Nhập tên doanh nghiệp"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  className={`h-11 ${errors.name ? "border-red-500" : ""}`}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="industry" className="text-base font-semibold">
                  Lĩnh vực hoạt động
                </Label>
                <Input
                  id="industry"
                  placeholder="Ví dụ: Công nghệ, Sản xuất..."
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="email" className="text-base font-semibold">
                  Email liên hệ <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="contact@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email)
                      setErrors({ ...errors, email: undefined });
                  }}
                  className={`h-11 ${errors.email ? "border-red-500" : ""}`}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="phone" className="text-base font-semibold">
                  Số điện thoại <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  placeholder="Nhập số điện thoại"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone)
                      setErrors({ ...errors, phone: undefined });
                  }}
                  className={`h-11 ${errors.phone ? "border-red-500" : ""}`}
                />
                {errors.phone && (
                  <p className="text-sm text-red-500">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="description" className="text-base font-semibold">
                Mô tả ngắn
              </Label>
              <Textarea
                id="description"
                placeholder="Giới thiệu ngắn gọn về doanh nghiệp của bạn..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
        </div>

        <div className="border-t pt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            Thông tin chi tiết
          </h3>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <Label htmlFor="address" className="text-base font-semibold">
                Địa chỉ <span className="text-red-500">*</span>
              </Label>
              <Input
                id="address"
                placeholder="Nhập địa chỉ trụ sở chính"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address)
                    setErrors({ ...errors, address: undefined });
                }}
                className={`h-11 ${errors.address ? "border-red-500" : ""}`}
              />
              {errors.address && (
                <p className="text-sm text-red-500">{errors.address}</p>
              )}
            </div>

            <div className="space-y-3">
              <Label htmlFor="employees" className="text-base font-semibold">
                Số nhân viên
              </Label>
              <Input
                id="employees"
                placeholder="Số nhân viên"
                value={employees}
                onChange={(e) => {
                  setEmployees(e.target.value);
                  if (errors.employees)
                    setErrors({ ...errors, employees: undefined });
                }}
                className={`h-11 ${errors.employees ? "border-red-500" : ""}`}
              />
              {errors.employees && (
                <p className="text-sm text-red-500">{errors.employees}</p>
              )}
            </div>

            <div className="space-y-3">
              <Label htmlFor="website" className="text-base font-semibold">
                Website
              </Label>
              <Input
                id="website"
                placeholder="https://example.com"
                value={website}
                onChange={(e) => {
                  setWebsite(e.target.value);
                  if (errors.website)
                    setErrors({ ...errors, website: undefined });
                }}
                className={`h-11 ${errors.website ? "border-red-500" : ""}`}
              />
              {errors.website && (
                <p className="text-sm text-red-500">{errors.website}</p>
              )}
            </div>

            <div className="space-y-3">
              <Label htmlFor="taxId" className="text-base font-semibold">
                Mã số thuế
              </Label>
              <Input
                id="taxId"
                placeholder="Nhập mã số thuế"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="h-11"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t pt-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Cấu hình hệ thống
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Chọn hệ thống đơn vị đo lường cho toàn bộ dự án
            </p>
          </div>
          <RadioGroup
            value={unitSystem}
            onValueChange={setUnitSystem}
            className="space-y-4 mt-2"
          >
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="default" id="default" />
              <Label
                htmlFor="default"
                className="font-normal text-base cursor-pointer"
              >
                Hệ đo lường mặc định
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="si" id="si" />
              <Label
                htmlFor="si"
                className="font-normal text-base cursor-pointer"
              >
                Hệ đo lường quốc tế (SI)
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="uk" id="uk" />
              <Label
                htmlFor="uk"
                className="font-normal text-base cursor-pointer"
              >
                Hệ đo lường Anh
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="us" id="us" />
              <Label
                htmlFor="us"
                className="font-normal text-base cursor-pointer"
              >
                Hệ đo lường Mỹ
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="h-10 px-6"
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
