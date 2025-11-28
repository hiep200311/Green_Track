import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { currentUser } from "@/data/reportData";
import { User, Mail, Phone, Calendar, FileCheck, Globe } from "lucide-react";

interface ReportInfoProps {
  selectedYear: string;
}

export const ReportInfo = ({ selectedYear }: ReportInfoProps) => {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* General Info Section */}
      <Card className="lg:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            Thông tin người lập
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center gap-3 p-2 rounded-md bg-muted/50">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <p className="font-medium">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground">
                Quản trị viên hệ thống
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-muted-foreground flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5" /> Ngày lập
              </span>
              <span className="font-medium">
                {new Date().toLocaleDateString("vi-VN")}
              </span>
            </div>
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-muted-foreground flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" /> Email
              </span>
              <span className="font-medium">{currentUser.email}</span>
            </div>
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-muted-foreground flex items-center gap-2">
                <Phone className="h-3.5 w-3.5" /> SĐT
              </span>
              <span className="font-medium">{currentUser.phone}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mandatory Report Details Section */}
      <Card className="lg:col-span-2">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileCheck className="h-4 w-4 text-primary" />
            Thông tin báo cáo bắt buộc
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 text-sm">
            <div className="space-y-1">
              <span className="text-muted-foreground text-xs uppercase font-semibold">
                Giai đoạn báo cáo
              </span>
              <div className="flex items-center gap-2 font-medium p-2 bg-muted/30 rounded border">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                01/01/{selectedYear} - 31/12/{selectedYear}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-muted-foreground text-xs uppercase font-semibold">
                Tiêu chuẩn áp dụng
              </span>
              <div className="flex items-center gap-2 font-medium p-2 bg-muted/30 rounded border">
                <Globe className="h-4 w-4 text-muted-foreground" />
                GHG Protocol Corporate Standard
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-muted-foreground text-xs uppercase font-semibold">
                Ranh giới tổ chức
              </span>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground hover:bg-primary/80">
                  Phạm vi 1
                </span>
                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground hover:bg-primary/80">
                  Phạm vi 2
                </span>
                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
                  Phạm vi 3 (Một phần)
                </span>
              </div>
            </div>
          </div>

          <div className="text-sm rounded-lg border p-4 bg-muted/10">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Chi tiết Phạm vi 3
            </h4>
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                <span>Vận chuyển và phân phối (Upstream)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                <span>Mua sắm hàng hóa & dịch vụ</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                <span>Hoạt động liên quan đến nhiên liệu & năng lượng</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                <span>Công tác phí & đi lại của nhân viên</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
