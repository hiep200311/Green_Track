import React from "react";
import { Link } from "react-router-dom";
import {
    Package2,
    CheckCircle2,
    Target,         // Vision Icon
    Compass,        // Mission Icon
    Lightbulb,      // Innovation Icon
    ShieldCheck,    // Transparency Icon
    Leaf,           // Sustainability Icon
    Heart,          // Responsibility Icon
    ArrowRight,
    Cpu,
    Globe2,
    BarChart3,
    Users,
    Zap,
} from "lucide-react";
import Footer from "./footer";

// Import Header đã có
import Header from "./HeaderGuest";

// =================================================================
// === HERO SECTION
// =================================================================

const AboutHero = () => {
    return (
        <section className="relative py-20 md:py-32 bg-slate-900 overflow-hidden">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-900/60 z-10"></div>
                <img
                    src="https://images.unsplash.com/photo-1518655048521-f130df041f66?q=80&w=2070&auto=format&fit=crop"
                    alt="VDS Office"
                    className="w-full h-full object-cover opacity-40"
                />
            </div>

            <div className="container mx-auto px-4 md:px-6 relative z-20 text-white">
                <div className="max-w-3xl space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1 text-sm font-medium text-green-400 border border-green-500/20">
                        <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
                        Vietnam Digital Platform Solution JSC
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                        Xanh hóa Công nghệ <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                            Chuyển đổi Tương lai
                        </span>
                    </h1>
                    <p className="text-lg text-slate-300 leading-relaxed max-w-2xl">
                        VDS tiên phong cung cấp giải pháp công nghệ toàn diện cho hệ sinh thái Chuyển đổi Số & Chuyển đổi Xanh, hướng tới nền kinh tế Carbon thấp và phát triển bền vững.
                    </p>
                </div>
            </div>
        </section>
    );
};

// =================================================================
// === VISION & MISSION SECTION
// =================================================================

const VisionMission = () => {
    return (
        <section className="py-24 bg-white">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
                    {/* Vision */}
                    <div className="space-y-6">
                        <div className="h-14 w-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                            <Target className="h-7 w-7" />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900">Tầm nhìn</h2>
                        <p className="text-slate-600 text-lg leading-relaxed">
                            Trở thành đơn vị tiên phong cung cấp giải pháp công nghệ toàn diện cho hệ sinh thái Chuyển đổi Số & Xanh. Chúng tôi đóng góp vào công cuộc chuyển đổi kép của Quốc gia, thúc đẩy nền kinh tế carbon thấp, hội nhập toàn cầu và kiến tạo sự phát triển bền vững cho thế hệ tương lai.
                        </p>
                    </div>

                    {/* Mission */}
                    <div className="space-y-6">
                        <div className="h-14 w-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
                            <Compass className="h-7 w-7" />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900">Sứ mệnh</h2>
                        <ul className="space-y-4">
                            <li className="flex gap-4">
                                <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                                <span className="text-slate-600">Cung cấp giải pháp số toàn diện giúp nâng cao năng lực quản trị, minh bạch dữ liệu và tối ưu vận hành cho doanh nghiệp.</span>
                            </li>
                            <li className="flex gap-4">
                                <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                                <span className="text-slate-600">Ứng dụng công nghệ Số & Xanh để đo đếm, quản lý và cắt giảm khí nhà kính, đáp ứng tiêu chuẩn ESG và mục tiêu Net Zero quốc gia.</span>
                            </li>
                            <li className="flex gap-4">
                                <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                                <span className="text-slate-600">Kết nối hệ sinh thái đổi mới sáng tạo giữa Doanh nghiệp - Chính phủ - Cộng đồng nhằm thúc đẩy kinh tế số và tài chính xanh.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
};

// =================================================================
// === CORE VALUES SECTION
// =================================================================

const CoreValues = () => {
    const values = [
        {
            icon: <Lightbulb className="h-8 w-8 text-yellow-600" />,
            bg: "bg-yellow-50",
            title: "Đổi mới sáng tạo",
            desc: "Không ngừng nghiên cứu, cải tiến và ứng dụng công nghệ để mang đến các giải pháp hiệu quả, phù hợp và bền vững cho doanh nghiệp."
        },
        {
            icon: <ShieldCheck className="h-8 w-8 text-blue-600" />,
            bg: "bg-blue-50",
            title: "Minh bạch",
            desc: "Hành động với tinh thần trung thực, trách nhiệm và minh bạch trong mọi hoạt động, dữ liệu và cam kết lấy niềm tin làm nền tảng cho mọi hợp tác."
        },
        {
            icon: <Leaf className="h-8 w-8 text-green-600" />,
            bg: "bg-green-50",
            title: "Phát triển bền vững",
            desc: "Đặt yếu tố bền vững làm trọng tâm trong mọi chiến lược, hài hòa giữa lợi ích kinh tế, xã hội và môi trường."
        },
        {
            icon: <Heart className="h-8 w-8 text-red-600" />,
            bg: "bg-red-50",
            title: "Trách nhiệm xã hội",
            desc: "Chủ động đóng góp vào nỗ lực quốc gia và toàn cầu trong ứng phó biến đổi khí hậu, giảm phát thải và bảo vệ hành tinh xanh."
        }
    ];

    return (
        <section className="py-24 bg-slate-50">
            <div className="container mx-auto px-4 md:px-6">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl mb-4">Giá Trị Cốt Lõi</h2>
                    <p className="text-slate-600 text-lg">
                        Những nguyên tắc định hình văn hóa và cam kết của VDS đối với khách hàng và cộng đồng.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {values.map((item, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className={`h-16 w-16 ${item.bg} rounded-2xl flex items-center justify-center mb-6`}>
                                {item.icon}
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-4">{item.title}</h3>
                            <p className="text-slate-600 leading-relaxed text-sm">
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
// === FIELDS OF ACTIVITY SECTION
// =================================================================

const FieldsOfActivity = () => {
    const fields = [
        { icon: <Globe2 className="h-6 w-6" />, title: "Kiểm kê Khí nhà kính" },
        { icon: <BarChart3 className="h-6 w-6" />, title: "Báo cáo ESG" },
        { icon: <Zap className="h-6 w-6" />, title: "Kiểm toán năng lượng" },
        { icon: <Leaf className="h-6 w-6" />, title: "Tín chỉ Carbon" },
        { icon: <Cpu className="h-6 w-6" />, title: "Chuyển đổi số" },
    ];

    return (
        <section className="py-24 bg-white">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-12 rounded-3xl bg-slate-900 p-12 md:p-16 text-white overflow-hidden relative">
                    {/* Decor */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-green-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                    <div className="relative z-10 space-y-6 max-w-xl">
                        <h2 className="text-3xl md:text-4xl font-bold">Lĩnh vực hoạt động</h2>
                        <p className="text-slate-300 text-lg">
                            Chúng tôi cung cấp hệ sinh thái giải pháp toàn diện giúp doanh nghiệp thực hiện mục tiêu kép: Tăng trưởng kinh tế & Bảo vệ môi trường.
                        </p>
                        <div className="flex flex-wrap gap-3 pt-2">
                            {fields.map((field, i) => (
                                <div key={i} className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm font-medium hover:bg-white/20 transition-colors cursor-default border border-white/5">
                                    {field.icon}
                                    {field.title}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative z-10 flex-shrink-0">
                        <Link to="/contact">
                            <button className="inline-flex items-center justify-center rounded-xl bg-green-600 px-8 py-4 text-base font-bold text-white hover:bg-green-700 transition-all shadow-lg shadow-green-600/30">
                                Liên hệ hợp tác <ArrowRight className="ml-2 h-5 w-5" />
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    )
}


// =================================================================
// === MAIN PAGE COMPONENT
// =================================================================

const AboutPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-green-100 selection:text-green-900">
            <Header />
            <main>
                <AboutHero />
                <VisionMission />
                <CoreValues />
                <FieldsOfActivity />
            </main>
            <Footer />
        </div>
    );
};

export default AboutPage;