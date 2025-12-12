import React, { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  HelpCircle,
  Mail,
  Phone,
  MessageCircle,
  Book,
  FileQuestion,
  Send,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const Support = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const faqs = [
    {
      question: 'Làm thế nào để thay đổi thông tin công ty?',
      answer:
        'Bạn có thể truy cập vào trang "Cài đặt tài khoản" > "Thông tin tổ chức" để cập nhật các thông tin về công ty của mình.',
    },
    {
      question: 'Tôi có thể xuất báo cáo định dạng nào?',
      answer:
        'Hệ thống hỗ trợ xuất báo cáo dưới dạng PDF và Excel. Bạn có thể tìm thấy nút "Xuất báo cáo" ở góc trên bên phải của các trang báo cáo.',
    },
    {
      question: 'Làm sao để thêm một cơ sở mới?',
      answer:
        'Truy cập vào trang "Cơ sở", sau đó nhấn nút "Thêm mới" ở góc trên bên phải. Điền đầy đủ thông tin và nhấn "Lưu".',
    },
    {
      question: 'Tôi quên mật khẩu thì phải làm sao?',
      answer:
        'Tại màn hình đăng nhập, vui lòng nhấn vào liên kết "Quên mật khẩu" và làm theo hướng dẫn để đặt lại mật khẩu của bạn.',
    },
  ];

  return (
    <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <PageHeader
        title="Trợ giúp & Hỗ trợ"
        description="Chúng tôi ở đây để giúp bạn. Tìm câu trả lời hoặc liên hệ với chúng tôi."
        icon={HelpCircle}
        iconClassName="bg-cyan-600 shadow-cyan-600/20"
      />

      {/* Contact Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-base">Email Hỗ trợ</CardTitle>
              <CardDescription>Phản hồi trong 24h</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium text-slate-900">
              support@greentrack.com
            </p>
            <Button variant="link" className="px-0 text-blue-600 h-auto mt-2">
              Gửi email ngay &rarr;
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <Phone className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-base">Tổng đài</CardTitle>
              <CardDescription>Hỗ trợ 24/7</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium text-slate-900">1900 123 456</p>
            <Button variant="link" className="px-0 text-green-600 h-auto mt-2">
              Gọi ngay &rarr;
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <MessageCircle className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-base">Chat trực tuyến</CardTitle>
              <CardDescription>Trò chuyện với nhân viên</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium text-slate-900">
              Đang trực tuyến
            </p>
            <Button variant="link" className="px-0 text-purple-600 h-auto mt-2">
              Bắt đầu chat &rarr;
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* FAQs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <FileQuestion className="h-5 w-5 text-slate-500" />
            <h2 className="text-lg font-semibold text-slate-900">
              Câu hỏi thường gặp
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden transition-all hover:border-slate-300"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-4 text-left font-medium text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  {faq.question}
                  {openFaqIndex === index ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                {openFaqIndex === index && (
                  <div className="px-4 pb-4 pt-0 text-sm text-slate-600 animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="pl-4 border-l-2 border-slate-100">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 mt-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white border border-slate-200 rounded-lg text-slate-600 shadow-sm">
                <Book className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Tài liệu hướng dẫn
                </h3>
                <p className="text-sm text-slate-500">
                  Xem chi tiết cách sử dụng các tính năng.
                </p>
              </div>
            </div>
            <Button variant="outline" className="bg-white">
              Xem tài liệu
            </Button>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-1">
          <Card className="h-full border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle>Gửi yêu cầu hỗ trợ</CardTitle>
              <CardDescription>
                Chúng tôi sẽ phản hồi qua email của bạn sớm nhất có thể.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Tiêu đề</Label>
                <Input id="subject" placeholder="Vấn đề của bạn là gì?" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Nội dung chi tiết</Label>
                <Textarea
                  id="message"
                  placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải..."
                  className="min-h-[120px]"
                />
              </div>
              <Button className="w-full gap-2 bg-slate-900 hover:bg-slate-800">
                <Send className="h-4 w-4" /> Gửi yêu cầu
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
};

export default Support;
