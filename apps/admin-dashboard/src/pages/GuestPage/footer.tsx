import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
    Package2,
} from "lucide-react"; const Footer = () => {
    return (
        <footer className="bg-white border-t border-slate-100 pt-16 pb-8">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
                    <div className="col-span-2 lg:col-span-2 space-y-4">
                        <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
                                <Package2 className="h-5 w-5" />
                            </div>
                            GreenTrack
                        </div>
                        <p className="text-slate-500 max-w-xs">
                            Nền tảng quản lý môi trường và phát triển bền vững hàng đầu dành cho doanh nghiệp Việt Nam.
                        </p>
                        <div className="flex gap-4">
                            {/* Social Icons Mock */}
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-8 w-8 bg-slate-100 rounded-full hover:bg-green-100 hover:text-green-600 transition-colors cursor-pointer"></div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-bold text-slate-900">Sản phẩm</h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                            <li><Link to="#" className="hover:text-green-600">Tính năng</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Bảo mật</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Tích hợp</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Khách hàng</Link></li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-bold text-slate-900">Công ty</h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                            <li><Link to="#" className="hover:text-green-600">Về chúng tôi</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Tuyển dụng</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Blog</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Liên hệ</Link></li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-bold text-slate-900">Hỗ trợ</h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                            <li><Link to="#" className="hover:text-green-600">Trung tâm hỗ trợ</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Tài liệu API</Link></li>
                            <li><Link to="#" className="hover:text-green-600">Trạng thái hệ thống</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
                    <p>© 2024 GreenTrack Inc. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link to="#" className="hover:text-slate-900">Điều khoản</Link>
                        <Link to="#" className="hover:text-slate-900">Chính sách riêng tư</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
export default Footer;