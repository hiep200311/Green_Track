import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
    Package2,
    PieChart,
    CheckCircle2,
    PlayCircle,
    Leaf,
    BarChart3,
    ShieldCheck,
    Globe2,
    Zap,
    Factory,
    Trash2,
    TrendingDown,
} from "lucide-react";
import Header from "./HeaderGuest"
import Footer from "./footer";
// =================================================================
// === UI COMPONENTS (Reused)
// =================================================================

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" | "link" | "white", size?: "sm" | "md" | "lg" }> = ({ variant = "primary", size = "md", className = "", children, ...props }) => {
    const base = "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:pointer-events-none";

    const variants = {
        primary: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
        outline: "border border-slate-200 bg-white hover:bg-slate-50 text-slate-900",
        ghost: "hover:bg-slate-100 text-slate-700",
        link: "text-green-600 underline-offset-4 hover:underline",
        white: "bg-white text-green-700 hover:bg-slate-100 shadow-sm"
    };

    const sizes = {
        sm: "h-9 px-3 text-xs",
        md: "h-10 px-4 py-2 text-sm",
        lg: "h-12 px-8 text-base",
    };
    return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
};

const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-800 ${className}`}>
        {children}
    </span>
);


// =================================================================
// === HERO SECTION
// =================================================================

const HeroSection = () => {
    return (
        <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32 bg-slate-50">
            {/* Background Decor */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
                <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-green-200/30 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-200/30 rounded-full blur-3xl" />
            </div>

            <div className="container mx-auto px-4 md:px-6 relative z-10">
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
                    {/* --- LEFT COLUMN: TEXT CONTENT --- */}
                    <div className="flex flex-col justify-center space-y-8">
                        <div className="space-y-4">
                            <Badge className="w-fit">Giải pháp ESG hàng đầu Việt Nam 🇻🇳</Badge>
                            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
                                Quản lý Khí thải & <br />
                                <span className="text-green-600">Phát triển Bền vững</span>
                            </h1>
                            <p className="max-w-[600px] text-slate-600 md:text-lg/relaxed">
                                Nền tảng toàn diện giúp doanh nghiệp đo lường, báo cáo và giảm thiểu dấu chân carbon theo tiêu chuẩn quốc tế (ISO 14064, GHG Protocol).
                            </p>
                        </div>
                        <div className="flex flex-col gap-3 min-[400px]:flex-row">
                            <Link to="/register">
                                <Button variant="primary" size="lg" className="gap-2 shadow-lg shadow-green-600/20 w-full sm:w-auto">
                                    Dùng thử miễn phí
                                </Button>
                            </Link>
                            <Button variant="outline" size="lg" className="gap-2 w-full sm:w-auto">
                                <PlayCircle className="h-4 w-4" /> Xem demo
                            </Button>
                        </div>

                        {/* Social Proof Text */}
                        <div className="flex items-center gap-4 text-sm text-slate-500 pt-4">
                            <div className="flex -space-x-2">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">User</div>
                                ))}
                            </div>
                            <p>Tin dùng bởi <span className="font-bold text-slate-900">500+</span> doanh nghiệp</p>
                        </div>
                    </div>

                    {/* --- RIGHT COLUMN: MOCK DASHBOARD --- */}
                    <div className="relative mx-auto w-full max-w-[600px] lg:max-w-none">
                        <div className="relative rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">

                            {/* Mock Browser Header */}
                            <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/50 px-4 py-3">
                                <div className="h-3 w-3 rounded-full bg-red-400" />
                                <div className="h-3 w-3 rounded-full bg-yellow-400" />
                                <div className="h-3 w-3 rounded-full bg-green-400" />
                                <div className="ml-2 text-xs text-slate-400 font-medium bg-white px-2 py-0.5 rounded-md border border-slate-100">dashboard.greentrack.vn</div>
                            </div>

                            {/* Mock Dashboard Content */}
                            <div className="p-4 sm:p-6 bg-slate-50/30 space-y-4">

                                {/* Row 1: 3 Key Metrics Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {/* Card 1: Net Emissions (Khí thải ròng) */}
                                    <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                                        <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500 uppercase">
                                            <Leaf className="h-3 w-3 text-green-600" /> Khí thải ròng
                                        </div>
                                        <div className="text-xl font-bold text-slate-900">850 <span className="text-xs font-normal text-slate-400">tCO2e</span></div>
                                        <div className="text-[10px] text-green-600 flex items-center gap-1 font-medium">
                                            <TrendingDown className="h-3 w-3" /> -12% tháng này
                                        </div>
                                    </div>

                                    {/* Card 2: Gross Emissions (Khí thải phát ra) */}
                                    <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                                        <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500 uppercase">
                                            <Factory className="h-3 w-3 text-blue-600" /> Khí thải phát ra
                                        </div>
                                        <div className="text-xl font-bold text-slate-900">1,240 <span className="text-xs font-normal text-slate-400">tCO2e</span></div>
                                        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1">
                                            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '70%' }}></div>
                                        </div>
                                    </div>

                                    {/* Card 3: Waste (Chất thải) */}
                                    <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm space-y-1">
                                        <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500 uppercase">
                                            <Trash2 className="h-3 w-3 text-orange-600" /> Chất thải rắn
                                        </div>
                                        <div className="text-xl font-bold text-slate-900">4.2 <span className="text-xs font-normal text-slate-400">tấn</span></div>
                                        <div className="text-[10px] text-orange-600 font-medium bg-orange-50 px-1.5 py-0.5 rounded w-fit">
                                            Cần chú ý
                                        </div>
                                    </div>
                                </div>

                                {/* Row 2: Charts */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 h-48">

                                    {/* Chart 1: Emission Trends (Xu hướng) - Chiếm 2 phần */}
                                    <div className="sm:col-span-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
                                        <div className="flex justify-between items-center mb-2">
                                            <h3 className="text-xs font-bold text-slate-700">Xu hướng phát thải (2024)</h3>
                                            <div className="text-[10px] text-slate-400">6 tháng qua</div>
                                        </div>

                                        {/* Mock Bar Chart Area */}
                                        <div className="flex items-end justify-between gap-2 h-full pt-2">
                                            {[65, 55, 70, 50, 45, 40].map((h, i) => (
                                                <div key={i} className="w-full flex flex-col items-center gap-1 group cursor-pointer">
                                                    {/* Tooltip giả */}
                                                    <div className="opacity-0 group-hover:opacity-100 text-[10px] bg-slate-800 text-white px-1 rounded absolute -mt-6 transition-opacity">
                                                        {h * 10}t
                                                    </div>
                                                    <div className="w-full bg-green-50 rounded-t-sm relative h-24">
                                                        <div
                                                            className="absolute bottom-0 w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t-sm transition-all duration-500 group-hover:bg-green-600"
                                                            style={{ height: `${h}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-[10px] text-slate-400">T{i + 1}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Chart 2: Allocation by Source (Phân bổ nguồn) - Chiếm 1 phần */}
                                    <div className="sm:col-span-1 bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col">
                                        <div className="flex items-center gap-2 mb-3">
                                            <PieChart className="h-3 w-3 text-slate-500" />
                                            <h3 className="text-xs font-bold text-slate-700">Nguồn thải</h3>
                                        </div>

                                        <div className="flex-1 flex items-center justify-center relative">
                                            {/* Mock Donut Chart using Conic Gradient */}
                                            <div
                                                className="h-24 w-24 rounded-full relative"
                                                style={{
                                                    background: 'conic-gradient(#22c55e 0% 55%, #3b82f6 55% 85%, #f97316 85% 100%)'
                                                }}
                                            >
                                                <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center flex-col">
                                                    <span className="text-xs font-bold text-slate-700">100%</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Legend */}
                                        <div className="mt-3 space-y-1.5">
                                            <div className="flex items-center justify-between text-[10px]">
                                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500"></div>Điện năng</div>
                                                <span className="font-medium">55%</span>
                                            </div>
                                            <div className="flex items-center justify-between text-[10px]">
                                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500"></div>Sản xuất</div>
                                                <span className="font-medium">30%</span>
                                            </div>
                                            <div className="flex items-center justify-between text-[10px]">
                                                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-500"></div>Vận tải</div>
                                                <span className="font-medium">15%</span>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>

                        {/* Floating Badge Animation */}
                        <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-slate-100 flex items-center gap-3 animate-bounce duration-[3000ms]">
                            <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                <ShieldCheck className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 font-medium">Trạng thái</p>
                                <p className="text-sm font-bold text-slate-900">Đạt chuẩn ISO 14064</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

// =================================================================
// === FEATURES SECTION
// =================================================================

const FeaturesSection = () => {
    const features = [
        {
            icon: <BarChart3 className="h-6 w-6 text-blue-600" />,
            bg: "bg-blue-50",
            title: "Báo cáo Tự động",
            desc: "Tự động thu thập dữ liệu và tạo báo cáo khí thải chỉ với một cú nhấp chuột. Xuất file PDF/Excel chuẩn chỉnh."
        },
        {
            icon: <Globe2 className="h-6 w-6 text-green-600" />,
            bg: "bg-green-50",
            title: "Tuân thủ Quốc tế",
            desc: "Hệ thống được cập nhật liên tục theo các tiêu chuẩn GHG Protocol, ISO 14064 và quy định pháp luật Việt Nam."
        },
        {
            icon: <ShieldCheck className="h-6 w-6 text-purple-600" />,
            bg: "bg-purple-50",
            title: "Kiểm kê Khí thải",
            desc: "Theo dõi chi tiết phát thải từ Phạm vi 1, 2 đến 3. Quản lý đa điểm, đa cơ sở sản xuất trên một nền tảng."
        },
        {
            icon: <Zap className="h-6 w-6 text-yellow-600" />,
            bg: "bg-yellow-50",
            title: "Tối ưu Năng lượng",
            desc: "Phân tích biểu đồ tiêu thụ năng lượng, đưa ra gợi ý tiết kiệm chi phí và giảm phát thải thông minh."
        }
    ];

    return (
        <section className="py-24 bg-white">
            <div className="container mx-auto px-4 md:px-6">
                <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                        Mọi thứ bạn cần để <br /> Quản lý Xanh
                    </h2>
                    <p className="text-lg text-slate-600">
                        Chúng tôi cung cấp bộ công cụ đầy đủ giúp doanh nghiệp chuyển đổi số quy trình quản lý môi trường.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((item, idx) => (
                        <div key={idx} className="group relative p-8 bg-white rounded-2xl border border-slate-100 hover:border-green-100 hover:shadow-xl hover:shadow-green-900/5 transition-all duration-300">
                            <div className={`h-12 w-12 ${item.bg} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                {item.icon}
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                            <p className="text-slate-500 leading-relaxed">
                                {item.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// =================================================================
// === STATS & CTA SECTION
// =================================================================

const StatsSection = () => {
    return (
        <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
            {/* Decor */}
            <div className="absolute top-0 right-0 p-20 opacity-10">
                <Globe2 className="h-96 w-96" />
            </div>

            <div className="container mx-auto px-4 md:px-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center divide-y md:divide-y-0 md:divide-x divide-slate-700/50">
                    <div className="p-4">
                        <div className="text-4xl md:text-5xl font-bold text-green-400 mb-2">500+</div>
                        <div className="text-slate-300">Doanh nghiệp tin dùng</div>
                    </div>
                    <div className="p-4">
                        <div className="text-4xl md:text-5xl font-bold text-blue-400 mb-2">1.2M</div>
                        <div className="text-slate-300">Tấn CO2 được quản lý</div>
                    </div>
                    <div className="p-4">
                        <div className="text-4xl md:text-5xl font-bold text-purple-400 mb-2">100%</div>
                        <div className="text-slate-300">Tuân thủ pháp lý</div>
                    </div>
                </div>
            </div>
        </section>
    )
}

const CTASection = () => {
    return (
        <section className="py-24 bg-green-50">
            <div className="container mx-auto px-4 md:px-6">
                <div className="bg-green-600 rounded-3xl p-8 md:p-16 text-center md:text-left relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="space-y-4 max-w-xl">
                            <h2 className="text-3xl md:text-4xl font-bold text-white">
                                Sẵn sàng cho hành trình Net Zero?
                            </h2>
                            <p className="text-green-100 text-lg">
                                Đăng ký ngay hôm nay để nhận bản dùng thử 14 ngày miễn phí trọn bộ tính năng cao cấp.
                            </p>
                            <ul className="space-y-2 text-white/90">
                                <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /> Không cần thẻ tín dụng</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /> Hủy bất cứ lúc nào</li>
                            </ul>
                        </div>
                        <div className="flex flex-col w-full md:w-auto gap-4">
                            <Button variant="white" size="lg" className="w-full md:w-auto">
                                Đăng ký miễn phí
                            </Button>
                            <Button className="bg-green-700 text-white hover:bg-green-800 w-full md:w-auto border border-green-500">
                                Liên hệ tư vấn
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

// =================================================================
// === FOOTER
// =================================================================


// =================================================================
// === MAIN COMPONENT (ĐÃ XÓA ROUTER WRAPPER)
// =================================================================

const GuestPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-green-100 selection:text-green-900">
            <Header />
            <main>
                <HeroSection />
                <FeaturesSection />
                <StatsSection />
                <CTASection />
            </main>
            <Footer />
        </div>
    );
};

export default GuestPage;