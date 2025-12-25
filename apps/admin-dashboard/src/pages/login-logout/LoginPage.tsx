import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Package2, ArrowRight, Loader2, ChevronLeft } from 'lucide-react';

const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(formData.email, formData.password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.',
      );
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Redirect to backend Google OAuth endpoint (use configured API base or same origin)
    window.location.href = `${import.meta.env.VITE_API_BASE_URL || window.location.origin}/api/v1/auth/google`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const { width, height, left, top } = currentTarget.getBoundingClientRect();

    const x = (clientX - left) / width - 0.5;
    const y = (clientY - top) / height - 0.5;

    setMousePosition({ x, y });
  };

  return (
    <div className="w-full min-h-screen grid lg:grid-cols-2 font-sans text-slate-900 bg-white">
      {/* --- LEFT SIDE: FORM --- */}
      <div className="relative flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-white z-20">
        {/* Absolute Back Button */}
        <Link
          to="/"
          className="absolute top-8 left-8 sm:left-12 p-2 rounded-full hover:bg-slate-50 transition-colors text-slate-400 hover:text-slate-700"
          title="Quay lại trang chủ"
        >
          <ChevronLeft className="h-6 w-6" />
        </Link>

        <div className="mx-auto w-full max-w-sm space-y-10">
          {/* Minimal Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 font-bold text-xl text-slate-900 tracking-tight">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Package2 className="h-5 w-5" />
              </div>
              GreenTrack
            </div>

            <div className="space-y-2 pt-2">
              <h1 className="text-3xl font-light tracking-tight text-slate-900">
                Welcome back
              </h1>
              <p className="text-slate-500 text-base font-light">
                Quản trị dữ liệu ESG hiệu quả và minh bạch.
              </p>
            </div>
          </div>

          {/* Login Options */}
          <div className="space-y-6">
            {/* Google Sign In - Clean & Minimal */}
            <button
              onClick={handleGoogleLogin}
              className="group relative flex w-full items-center justify-center gap-3 rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 h-12"
            >
              <svg
                className="h-5 w-5 opacity-80 group-hover:scale-110 transition-transform"
                viewBox="0 0 24 24"
              >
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
              <span>Tiếp tục với Google</span>
            </button>

            {/* Micro Divider */}
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-100" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-semibold text-slate-300">
                <span className="bg-white px-3">or</span>
              </div>
            </div>

            {/* Simple Form */}
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600 flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="group space-y-1.5">
                  <label className="text-xs font-medium text-slate-500 ml-1">
                    WORK EMAIL
                  </label>
                  <div className="relative transition-all duration-200">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="name@company.com"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/10 transition-all placeholder:text-slate-300"
                    />
                  </div>
                </div>

                <div className="group space-y-1.5">
                  <label className="text-xs font-medium text-slate-500 ml-1">
                    PASSWORD
                  </label>
                  <div className="relative transition-all duration-200">
                    <input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/10 transition-all placeholder:text-slate-300"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-900 text-white rounded-xl px-4 py-3.5 text-sm font-medium hover:bg-emerald-950 focus:outline-none focus:ring-4 focus:ring-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-900/10 hover:shadow-emerald-900/20 active:scale-[0.98]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-200" />
                      <span>Đang xử lý...</span>
                    </>
                  ) : (
                    <>
                      <span>Đăng nhập</span>
                      <ArrowRight className="h-4 w-4 text-emerald-200 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="text-center pt-4">
            <p className="text-xs text-slate-400">
              Chưa có tài khoản?{' '}
              <span className="text-emerald-800 font-medium cursor-pointer hover:underline">
                Liên hệ quản trị viên
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* --- RIGHT SIDE: NATURE & ESG (Interactive) --- */}
      <div
        className="hidden lg:block relative bg-emerald-50 overflow-hidden group"
        onMouseMove={handleMouseMove}
      >
        <style>
          {`
            @keyframes floatUp {
              0% { transform: translateY(0) scale(0.5); opacity: 0; }
              20% { opacity: 0.8; }
              80% { opacity: 0.4; }
              100% { transform: translateY(-100px) scale(1.2); opacity: 0; }
            }
            .o2-bubble {
              position: absolute;
              background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0.4));
              border-radius: 50%;
              pointer-events: none;
              opacity: 0;
              box-shadow: 0 0 10px rgba(255,255,255,0.5);
            }
            .group:hover .o2-bubble {
              animation: floatUp 3s infinite ease-in-out;
            }
          `}
        </style>

        {/* Animated Video Background - Sunny Forest with Depth */}
        <div className="absolute inset-0 z-0 bg-emerald-950">
          <img
            src="https://images.pexels.com/photos/1671325/pexels-photo-1671325.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            alt="Forest Background"
            className="absolute inset-0 w-full h-full object-cover opacity-100"
          />
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="https://images.pexels.com/photos/1671325/pexels-photo-1671325.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
            className="w-full h-full object-cover scale-100 group-hover:scale-125 transition-transform duration-[3000ms] ease-out opacity-90 relative z-10"
            style={{
              transformOrigin: 'center bottom',
            }}
          >
            {/* Primary: Deep Forest Path with Sunlight */}
            <source
              src="https://videos.pexels.com/video-files/5405459/5405459-hd_1920_1080_30fps.mp4"
              type="video/mp4"
            />

            {/* Fallback 1: Sunlight through Trees */}
            <source
              src="https://videos.pexels.com/video-files/1448735/1448735-hd_1920_1080_30fps.mp4"
              type="video/mp4"
            />

            {/* Fallback 2: Different Pexels URL format just in case */}
            <source
              src="https://player.vimeo.com/external/464843946.sd.mp4?s=e735d4653606708681e13e5186b8d234a709087e&profile_id=165&oauth2_token_id=57447761"
              type="video/mp4"
            />
          </video>

          {/* Fresh/Bright Overlays */}
          <div className="absolute inset-0 bg-emerald-500/10 mix-blend-overlay z-20"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-900/40 to-transparent z-20"></div>

          {/* O2 Bubbles - Visualizing Oxygen Release */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="o2-bubble z-10"
              style={{
                left: `${Math.random() * 80 + 10}%`,
                top: `${Math.random() * 60 + 40}%`,
                width: `${Math.random() * 20 + 10}px`,
                height: `${Math.random() * 20 + 10}px`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${Math.random() * 2 + 3}s`,
              }}
            />
          ))}
        </div>

        {/* Content with Light/Clean Theme */}
        <div className="relative h-full flex flex-col justify-between p-16 z-20">
          {/* Top Badge - Glassmorphism Darker for Contrast */}
          <div
            className="flex justify-end transition-transform duration-100 ease-out"
            style={{
              transform: `translate(${mousePosition.x * 10}px, ${mousePosition.y * 10}px)`,
            }}
          >
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/40 border border-emerald-500/30 backdrop-blur-md shadow-lg">
              <div className="flex items-center justify-center h-5 w-5 rounded-full bg-emerald-500/20 text-emerald-400">
                <span className="text-[10px] font-bold">O₂</span>
              </div>
              <span className="text-xs font-semibold text-emerald-50 tracking-wide uppercase">
                Net Zero Ready
              </span>
            </div>
          </div>

          {/* Main Text Content - White Typography for Contrast */}
          <div
            className="max-w-xl space-y-10 slide-in-bottom transition-transform duration-100 ease-out"
            style={{
              transform: `translate(${mousePosition.x * 20}px, ${mousePosition.y * 20}px)`,
            }}
          >
            <h2 className="text-4xl lg:text-5xl font-light text-white leading-tight tracking-tight drop-shadow-lg">
              "Biến cam kết khí hậu thành <br />
              <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-300 drop-shadow-sm">
                hành động thực tế.
              </span>
              "
            </h2>

            {/* Minimalist Footer Info - Light Text */}
            <div className="flex items-center justify-between border-t border-white/20 pt-8">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                  <span className="font-semibold text-white tracking-wide">
                    GreenTrack® Ecosystem
                  </span>
                </div>
                <p className="text-sm text-emerald-100/70 pl-4 font-light">
                  Kiến tạo tương lai xanh
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-emerald-200/60 uppercase tracking-widest">
                  Powered by Nature
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
