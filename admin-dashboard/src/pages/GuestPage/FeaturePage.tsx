import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
    // Icons chung
    Menu, Package2, ArrowRight, CheckCircle2,
    // Icons tính năng
    BarChart3, FileText, Zap, Globe, ShieldCheck,
    Layers, Server, Smartphone, Bell, Download,
    FileJson, Share2
} from "lucide-react";
import Header from "./HeaderGuest"
import Footer from "./footer";

// =================================================================
// === UI COMPONENTS (Tái sử dụng)
// =================================================================

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" | "white", size?: "sm" | "md" | "lg" }> = ({ variant = "primary", size = "md", className = "", children, ...props }) => {
    const base = "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none disabled:opacity-50";
    const variants = {
        primary: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
        outline: "border border-slate-200 bg-white hover:bg-slate-50 text-slate-900",
        ghost: "hover:bg-slate-100 text-slate-700",
        white: "bg-white text-green-700 hover:bg-slate-100 shadow-sm"
    };
    const sizes = { sm: "h-9 px-3 text-xs", md: "h-10 px-4 py-2 text-sm", lg: "h-12 px-8 text-base" };
    return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
};

const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-800 ${className}`}>{children}</span>
);

// =================================================================
// === FEATURE SECTIONS
// =================================================================

const HeroFeatures = () => (
    <section className="py-20 bg-slate-50 text-center px-4">
        <div className="max-w-3xl mx-auto space-y-6">
            <Badge>Cập nhật mới 2024</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                Công cụ mạnh mẽ cho <br /> <span className="text-green-600">chiến lược ESG</span> của bạn
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">
                Khám phá bộ tính năng toàn diện giúp doanh nghiệp tự động hóa quy trình thu thập dữ liệu,
                tạo báo cáo chuẩn quốc tế và tối ưu hóa hiệu suất năng lượng.
            </p>
        </div>
    </section>
);

// --- Feature 1: Dashboard & Analytics ---
const FeatureDashboard = () => (
    <section className="py-20 bg-white overflow-hidden">
        <div className="container mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6 order-2 lg:order-1">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <BarChart3 className="h-6 w-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Phân tích dữ liệu thời gian thực</h2>
                    <p className="text-slate-600 text-lg leading-relaxed">
                        Không còn chờ đợi báo cáo cuối tháng. Theo dõi lượng phát thải carbon, tiêu thụ điện năng và nước ngay lập tức qua Dashboard trực quan.
                    </p>
                    <ul className="space-y-3">
                        {[
                            "Tích hợp dữ liệu từ IoT Sensors & Smart Meters",
                            "Phân tích xu hướng phát thải theo ngày/tuần/tháng",
                            "Cảnh báo bất thường khi vượt ngưỡng cho phép"
                        ].map((item, i) => (
                            <li key={i} className="flex items-center gap-3 text-slate-700">
                                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" /> {item}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Mock UI: Dashboard */}
                <div className="order-1 lg:order-2 relative">
                    <div className="absolute -inset-4 bg-gradient-to-r from-blue-100 to-green-100 rounded-3xl blur-2xl opacity-50"></div>
                    <div className="relative bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 space-y-6">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                            <div className="font-bold text-slate-900">Tổng quan Khí thải</div>
                            <div className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">Tháng này</div>
                        </div>
                        <div className="flex items-end justify-between gap-2 h-40">
                            {[30, 45, 35, 60, 75, 50, 80].map((h, i) => (
                                <div key={i} className="w-full bg-blue-50 rounded-t-md relative group">
                                    <div className="absolute bottom-0 w-full bg-blue-500 rounded-t-md transition-all duration-500" style={{ height: `${h}%` }}></div>
                                    {/* Tooltip Mock */}
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                        {h * 12} tCO2e
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                                <div className="text-xs text-red-500 mb-1">Phạm vi 1 (Trực tiếp)</div>
                                <div className="font-bold text-lg text-slate-900">1,204 tấn</div>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                                <div className="text-xs text-orange-500 mb-1">Phạm vi 2 (Năng lượng)</div>
                                <div className="font-bold text-lg text-slate-900">850 tấn</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
);

// --- Feature 2: Reporting ---
const FeatureReporting = () => (
    <section className="py-20 bg-slate-50 overflow-hidden">
        <div className="container mx-auto px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Mock UI: Report Document */}
                <div className="relative">
                    <div className="absolute -inset-4 bg-gradient-to-r from-green-100 to-purple-100 rounded-3xl blur-2xl opacity-50"></div>
                    <div className="relative bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <FileText className="h-4 w-4" /> Báo cáo ESG 2024.pdf
                            </div>
                            <Badge className="bg-green-500 text-white border-0">Đã duyệt</Badge>
                        </div>
                        <div className="p-6 space-y-4 opacity-50 pointer-events-none select-none">
                            <div className="h-4 w-3/4 bg-slate-200 rounded"></div>
                            <div className="h-4 w-full bg-slate-200 rounded"></div>
                            <div className="h-4 w-5/6 bg-slate-200 rounded"></div>
                            <div className="grid grid-cols-3 gap-4 pt-4">
                                <div className="h-24 bg-slate-100 rounded"></div>
                                <div className="h-24 bg-slate-100 rounded"></div>
                                <div className="h-24 bg-slate-100 rounded"></div>
                            </div>
                        </div>
                        <div className="absolute bottom-6 right-6">
                            <div className="flex gap-2">
                                <div className="h-10 w-10 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-600 border border-slate-100"><Share2 className="h-5 w-5" /></div>
                                <div className="h-10 w-10 bg-green-600 rounded-full shadow-lg flex items-center justify-center text-white"><Download className="h-5 w-5" /></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
                        <FileText className="h-6 w-6" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Tự động hóa Báo cáo ESG</h2>
                    <p className="text-slate-600 text-lg leading-relaxed">
                        Giảm 80% thời gian làm báo cáo thủ công. Hệ thống tự động tổng hợp dữ liệu và xuất báo cáo theo các tiêu chuẩn quốc tế mới nhất.
                    </p>
                    <ul className="space-y-3">
                        <li className="flex items-center gap-3 text-slate-700">
                            <CheckCircle2 className="h-5 w-5 text-green-500" /> Hỗ trợ chuẩn GRI, TCFD, SASB
                        </li>
                        <li className="flex items-center gap-3 text-slate-700">
                            <CheckCircle2 className="h-5 w-5 text-green-500" /> Tuân thủ Nghị định 06/2022/NĐ-CP & ISO 14064
                        </li>
                        <li className="flex items-center gap-3 text-slate-700">
                            <CheckCircle2 className="h-5 w-5 text-green-500" /> Xuất file đa định dạng (PDF, Excel, XBRL)
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    </section>
);

// --- Other Features Grid ---
const FeatureGrid = () => {
    const items = [
        { icon: <Layers className="h-6 w-6 text-purple-600" />, title: "Quản lý Chuỗi cung ứng", desc: "Theo dõi phát thải Phạm vi 3 từ nhà cung cấp và đối tác logistics." },
        { icon: <Zap className="h-6 w-6 text-yellow-600" />, title: "Tối ưu Năng lượng AI", desc: "Gợi ý các biện pháp tiết kiệm điện năng dựa trên phân tích hành vi tiêu dùng." },
        { icon: <Server className="h-6 w-6 text-blue-600" />, title: "API Integrations", desc: "Kết nối dễ dàng với ERP, SAP, Oracle để đồng bộ dữ liệu tài chính & sản xuất." },
        { icon: <ShieldCheck className="h-6 w-6 text-green-600" />, title: "Kiểm toán & Xác minh", desc: "Quy trình phê duyệt nhiều lớp đảm bảo dữ liệu chính xác cho kiểm toán viên." },
        { icon: <Smartphone className="h-6 w-6 text-pink-600" />, title: "Mobile App", desc: "Nhập liệu và chụp ảnh hóa đơn điện nước ngay tại hiện trường qua ứng dụng di động." },
        { icon: <Bell className="h-6 w-6 text-orange-600" />, title: "Cảnh báo Thông minh", desc: "Nhận thông báo ngay lập tức khi có chỉ số môi trường vượt ngưỡng an toàn." },
    ];

    return (
        <section className="py-24 bg-white">
            <div className="container mx-auto px-4 md:px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-slate-900">Và nhiều tính năng khác</h2>
                    <p className="text-slate-600 mt-4">Mọi công cụ bạn cần để quản trị bền vững đều có tại đây.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {items.map((item, idx) => (
                        <div key={idx} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all duration-300">
                            <div className="mb-4 p-3 bg-white rounded-lg w-fit shadow-sm border border-slate-100">{item.icon}</div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                            <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// =================================================================
// === FOOTER (REUSED)
// =================================================================
const FooterReused = () => (
    <footer className="bg-white border-t border-slate-100 pt-16 pb-8 font-sans">
        <div className="container mx-auto px-4 md:px-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
                <div className="col-span-2 space-y-4">
                    <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
                            <Package2 className="h-5 w-5" />
                        </div>
                        GreenTrack
                    </div>
                    <p className="text-slate-500 text-sm">Nền tảng quản lý môi trường hàng đầu Việt Nam.</p>
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 mb-4">Sản phẩm</h4>
                    <ul className="space-y-2 text-sm text-slate-600">
                        <li><Link to="#" className="hover:text-green-600">Tính năng</Link></li>
                        <li><Link to="#" className="hover:text-green-600">Bảo mật</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 mb-4">Công ty</h4>
                    <ul className="space-y-2 text-sm text-slate-600">
                        <li><Link to="#" className="hover:text-green-600">Về chúng tôi</Link></li>
                        <li><Link to="#" className="hover:text-green-600">Liên hệ</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 mb-4">Hỗ trợ</h4>
                    <ul className="space-y-2 text-sm text-slate-600">
                        <li><Link to="#" className="hover:text-green-600">Help Center</Link></li>
                        <li><Link to="#" className="hover:text-green-600">API Docs</Link></li>
                    </ul>
                </div>
            </div>
            <div className="pt-8 border-t border-slate-100 text-center text-sm text-slate-500">
                © 2024 GreenTrack Inc. All rights reserved.
            </div>
        </div>
    </footer>
);

// =================================================================
// === MAIN PAGE COMPONENT
// =================================================================

const FeaturesPage = () => {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-900">
            <Header />
            <main>
                <HeroFeatures />
                <FeatureDashboard />
                <FeatureReporting />
                <FeatureGrid />

                {/* CTA Section */}
                <section className="py-24 bg-green-600">
                    <div className="container mx-auto px-4 text-center text-white">
                        <h2 className="text-3xl md:text-4xl font-bold mb-6">Bắt đầu số hóa quy trình ESG ngay hôm nay</h2>
                        <p className="text-green-100 text-lg mb-8 max-w-2xl mx-auto">
                            Trải nghiệm miễn phí 14 ngày. Không cần thẻ tín dụng. Hủy bất kỳ lúc nào.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/register">
                                <Button variant="white" size="lg" className="w-full sm:w-auto">Đăng ký dùng thử</Button>
                            </Link>
                            <Button className="bg-green-700 text-white hover:bg-green-800 w-full sm:w-auto border border-green-500">Liên hệ Sales</Button>
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
};

export default FeaturesPage;