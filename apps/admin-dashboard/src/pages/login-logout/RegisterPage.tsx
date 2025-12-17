import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  Package2,
  Mail,
  Lock,
  User,
  Building2,
  ArrowRight,
  Loader2,
  Check,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';

const RegisterPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    email: '',
    password: '',
  });

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError('Vui lòng đồng ý với điều khoản dịch vụ');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      // Auto-create company with the provided companyName
      await register({
        email: formData.email,
        password: formData.password,
        fullName: formData.name,
        companyName: formData.companyName || `Company_${Date.now()}`, // Auto-generate if empty
      });
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.',
      );
      console.error('Registration error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Password validation
  const validatePassword = (password: string) => {
    return {
      minLength: password.length >= 8,
      hasLowercase: /[a-z]/.test(password),
      hasUppercase: /[A-Z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
  };

  const passwordValidation = validatePassword(formData.password);
  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2 font-sans text-slate-900">
      {/* --- LEFT SIDE: BRANDING (Đổi bên so với Login để tạo cảm giác mới) --- */}
      <div className="hidden lg:flex relative bg-green-800 flex-col justify-center p-12 overflow-hidden text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=2041&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/90 to-slate-900/90"></div>

        <div className="relative z-10 max-w-lg mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-green-300 border border-white/10">
            <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
            Phần mềm quản lý ESG số 1
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Bắt đầu hành trình <br /> Net Zero của bạn.
          </h1>
          <p className="text-lg text-green-100/80 leading-relaxed">
            Tham gia cùng hàng ngàn doanh nghiệp tiên phong cam kết vì một tương
            lai xanh. Quản lý dữ liệu, tạo báo cáo và tối ưu hóa năng lượng trên
            cùng một nền tảng.
          </p>

          <div className="grid gap-4 py-4">
            {[
              'Dùng thử miễn phí 14 ngày',
              'Không yêu cầu thẻ tín dụng',
              'Hỗ trợ kỹ thuật 24/7',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/20 border border-green-500/50">
                  <Check className="h-3 w-3 text-green-400" />
                </div>
                <span className="text-white/90">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* --- RIGHT SIDE: FORM --- */}
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="mx-auto w-full max-w-[450px] space-y-8">
          {/* Header */}
          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-bold text-xl text-slate-900 mb-6 lg:hidden"
            >
              <Package2 className="h-6 w-6 text-green-600" />
              GreenTrack
            </Link>
            <h2 className="text-3xl font-bold tracking-tight">
              Tạo tài khoản mới
            </h2>
            <p className="text-slate-500 mt-2">
              Hoàn toàn miễn phí. Không cần thẻ tín dụng.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Họ và tên
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Nguyễn Văn A"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email công việc
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Tối thiểu 8 ký tự"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                />
                {formData.password && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>

              {/* Password Requirements */}
              {(passwordFocused || formData.password) && (
                <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Yêu cầu mật khẩu:
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      {passwordValidation.minLength ? (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      <span
                        className={
                          passwordValidation.minLength
                            ? 'text-green-600 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        Tối thiểu 8 ký tự
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {passwordValidation.hasLowercase ? (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      <span
                        className={
                          passwordValidation.hasLowercase
                            ? 'text-green-600 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        Chữ thường (a-z)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {passwordValidation.hasUppercase ? (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      <span
                        className={
                          passwordValidation.hasUppercase
                            ? 'text-green-600 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        Chữ hoa (A-Z)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {passwordValidation.hasNumber ? (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      <span
                        className={
                          passwordValidation.hasNumber
                            ? 'text-green-600 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        Số (0-9)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {passwordValidation.hasSpecialChar ? (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      <span
                        className={
                          passwordValidation.hasSpecialChar
                            ? 'text-green-600 font-medium'
                            : 'text-slate-500'
                        }
                      >
                        Ký tự đặc biệt (!@#$%...)
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start space-x-2 pt-2">
              <div className="flex h-5 items-center">
                <input
                  id="terms"
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-green-600 focus:ring-green-600 accent-green-600"
                />
              </div>
              <label
                htmlFor="terms"
                className="text-sm text-slate-500 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Tôi đồng ý với{' '}
                <Link to="#" className="text-green-600 hover:underline">
                  Điều khoản dịch vụ
                </Link>{' '}
                và{' '}
                <Link to="#" className="text-green-600 hover:underline">
                  Chính sách bảo mật
                </Link>{' '}
                của GreenTrack.
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading || !agreed || !isPasswordValid}
              className="inline-flex w-full items-center justify-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-colors h-11 mt-4"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Đang tạo tài
                  khoản...
                </>
              ) : (
                <>
                  Đăng ký ngay <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-sm text-slate-500">
            Đã có tài khoản?{' '}
            <Link
              to="/login"
              className="font-semibold text-green-600 hover:text-green-500 hover:underline"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
