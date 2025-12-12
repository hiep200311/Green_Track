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
                            Nhập thông tin đăng nhập để truy cập bảng điều khiển ESG của bạn.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleLogin} className="space-y-5">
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
                    </form>

                    {/* Social Login Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-slate-200" />
                        </div>

                    </div>



                    <div className="text-center text-sm text-slate-500">
                        Chưa có tài khoản?{" "}
                        <Link to="/register" className="font-semibold text-green-600 hover:text-green-500 hover:underline">
                            Đăng ký dùng thử miễn phí
                        </Link>
                    </div>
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
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold">N</div>
                        <div>
                            <div className="text-white font-semibold">Nguyễn Văn A</div>
                            <div className="text-slate-400 text-sm">CEO, VinFast Energy</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;