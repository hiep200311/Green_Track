import React from "react";
import { Link } from "react-router-dom";
import {
  Package2,
  Check
} from "lucide-react";

const RegisterPage = () => {
  const handleGoogleSignUp = () => {
    // Redirect to backend Google OAuth endpoint (use configured API base or same origin)
    window.location.href = `${import.meta.env.VITE_API_BASE_URL || window.location.origin}/api/v1/auth/google`; 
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
              Đăng ký nhanh chóng với tài khoản Google
            </p>
          </div>

          {/* Google Sign Up Button */}
          <div className="space-y-4">
            <button
              onClick={handleGoogleSignUp}
              className="inline-flex w-full items-center justify-center gap-3 rounded-md bg-white border-2 border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 transition-colors h-12"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Đăng ký với Google</span>
            </button>

            {/* <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-500">Hoặc</span>
              </div>
            </div> */}

            {/* <p className="text-center text-sm text-slate-500">
              Bằng cách đăng ký, bạn đồng ý với{" "}
              <Link to="#" className="text-green-600 hover:underline">
                Điều khoản dịch vụ
              </Link>{" "}
              và{" "}
              <Link to="#" className="text-green-600 hover:underline">
                Chính sách bảo mật
              </Link>{" "}
              của chúng tôi.
            </p> */}
          </div>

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
