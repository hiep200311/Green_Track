import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

import {
    Package2,
    Mail,
    Lock,
    ArrowRight,
    Loader2,
    CheckCircle2
} from "lucide-react";

const LoginPage = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    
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
            setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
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
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    return (
        <div className="w-full min-h-screen lg:grid lg:grid-cols-2 font-sans text-slate-900">
            {/* --- LEFT SIDE: FORM --- */}
            <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-white">
                <div className="mx-auto w-full max-w-[400px] space-y-8">
                    <Button variant="secondary" className="flex items-center gap-2" size="sm">
                        <Link to="/">
                            Quay lại trang chủ

                        </Link>
                    </Button>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    {/* Header */}
                    <div className="text-center lg:text-left">
                        <Link to="/" className="inline-flex items-center gap-2 font-bold text-2xl text-slate-900 mb-6">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-600 text-white">
                                <Package2 className="h-5 w-5" />
                            </div>
                            GreenTrack
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight mt-2">Chào mừng trở lại!</h1>
                        <p className="text-slate-500 mt-2">
                            Đăng nhập để truy cập bảng điều khiển ESG của bạn.
                        </p>
                    </div>

                    {/* Google Sign In Button */}
                    <div className="space-y-4">
                        <button
                            onClick={handleGoogleLogin}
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
                            <span>Đăng nhập với Google</span>
                        </button>

                        {/* Social Login Divider */}
                        {/* <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-2 text-slate-500">Hoặc</span>
                            </div>
                        </div> */}
                    </div>

                    {/* Form */}
                    {/* <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <label htmlFor="email" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email doanh nghiệp</label>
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
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-10 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Mật khẩu</label>
                                <Link to="#" className="text-sm font-medium text-green-600 hover:text-green-500 hover:underline">
                                    Quên mật khẩu?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    placeholder="••••••••"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 pl-10 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex w-full items-center justify-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-colors h-11"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Đang xử lý...
                                </>
                            ) : (
                                <>
                                    Đăng nhập <ArrowRight className="ml-2 h-4 w-4" />
                                </>
                            )}
                        </button>
                    </form> */}

                    {/* <div className="text-center text-sm text-slate-500">
                        Chưa có tài khoản?{" "}
                        <Link to="/register" className="font-semibold text-green-600 hover:text-green-500 hover:underline">
                            Đăng ký dùng thử miễn phí
                        </Link>
                    </div> */}
                </div>
            </div>

            {/* --- RIGHT SIDE: BRANDING --- */}
            <div className="hidden lg:flex relative bg-slate-900 flex-col justify-between p-12 overflow-hidden">
                {/* Background Image/Effect */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-2 text-green-400 font-medium mb-4">
                        <CheckCircle2 className="h-5 w-5" /> Hơn 500+ doanh nghiệp tin dùng
                    </div>
                </div>

                <div className="relative z-10 space-y-6">
                    <blockquote className="text-2xl font-medium text-white leading-relaxed">
                        "GreenTrack đã giúp chúng tôi giảm 25% lượng khí thải carbon chỉ trong năm đầu tiên sử dụng. Một công cụ không thể thiếu cho chiến lược phát triển bền vững."
                    </blockquote>
                
                </div>
            </div>
        </div>
    );
};

export default LoginPage;