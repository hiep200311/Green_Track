import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export const Methodology = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          Phương pháp luận & Tiêu chuẩn
        </CardTitle>
        <CardDescription>
          Các tiêu chuẩn và phương pháp được sử dụng để tính toán lượng phát
          thải
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-foreground">
        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">
            1. Tiêu chuẩn áp dụng
          </h4>
          <p>
            Báo cáo này được lập dựa trên{" "}
            <strong>
              GHG Protocol Corporate Accounting and Reporting Standard
            </strong>{" "}
            (Tiêu chuẩn Kế toán và Báo cáo Doanh nghiệp của Nghị định thư Khí
            nhà kính). Đây là tiêu chuẩn được chấp nhận rộng rãi nhất trên toàn
            cầu về kiểm kê khí nhà kính.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">
            2. Phương pháp tính toán
          </h4>
          <p>Lượng phát thải được tính toán dựa trên công thức chung:</p>
          <div className="bg-muted p-3 rounded-md font-mono text-center text-foreground">
            Phát thải = Dữ liệu hoạt động x Hệ số phát thải
          </div>
          <p>
            Trong đó:
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>
                <strong>Dữ liệu hoạt động:</strong> Lượng nhiên liệu tiêu thụ,
                lượng điện năng sử dụng, v.v. được thu thập từ hóa đơn và đồng
                hồ đo.
              </li>
              <li>
                <strong>Hệ số phát thải:</strong> Được lấy từ các nguồn uy tín
                như IPCC (2006, 2019), Lưới điện Việt Nam (Bộ TN&MT), và các cơ
                sở dữ liệu quốc tế khác (DEFRA, EPA).
              </li>
            </ul>
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">
            3. Loại khí nhà kính
          </h4>
          <p>
            Báo cáo bao gồm 7 loại khí nhà kính chính theo quy định của Kyoto
            Protocol: CO₂, CH₄, N₂O, HFCs, PFCs, SF₆, và NF₃. Tất cả được quy
            đổi về tấn CO₂ tương đương (tCO₂e) sử dụng chỉ số GWP (Global
            Warming Potential) từ Báo cáo đánh giá lần thứ 5 (AR5) của IPCC.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">4. Loại trừ</h4>
          <p>
            Các nguồn phát thải sau chưa được tính toán trong báo cáo này do
            thiếu dữ liệu hoặc không trọng yếu (chiếm dưới 1% tổng phát thải):
            <ul className="list-disc pl-5 mt-1 space-y-1">
              <li>
                Rò rỉ từ hệ thống điều hòa không khí tại các văn phòng nhỏ.
              </li>
              <li>Phát thải từ quá trình xử lý nước thải sinh hoạt tại chỗ.</li>
            </ul>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
