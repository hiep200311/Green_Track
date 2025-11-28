import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Building2, FileDown, FileText, Filter } from "lucide-react";

interface ReportActionsProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  onExport: () => void;
  onPreview: () => void;
  isExporting?: boolean;
}

export const ReportActions = ({
  selectedYear,
  setSelectedYear,
  onExport,
  onPreview,
  isExporting = false,
}: ReportActionsProps) => {
  return (
    <Card className="bg-muted/30 border-none shadow-none">
      <CardContent className="p-4">
        <div className="flex flex-col space-y-4 md:flex-row md:items-end md:space-x-4 md:space-y-0">
          <div className="grid grid-cols-1 gap-4 flex-1 md:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-4 w-4" /> Phạm vi báo cáo
              </label>
              <Select>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Toàn bộ cơ sở" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toàn bộ doanh nghiệp</SelectItem>
                  <SelectItem value="facility1">Nhà máy A (Hà Nội)</SelectItem>
                  <SelectItem value="facility2">
                    Nhà máy B (Bình Dương)
                  </SelectItem>
                  <SelectItem value="office">Văn phòng chính</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Filter className="h-4 w-4" /> Loại báo cáo
              </label>
              <Select defaultValue="annual">
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Hàng năm" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="annual">Báo cáo thường niên</SelectItem>
                  <SelectItem value="quarterly">Báo cáo quý</SelectItem>
                  <SelectItem value="project">Theo dự án</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" /> Kỳ báo cáo
              </label>
              <Select
                onValueChange={setSelectedYear}
                defaultValue={selectedYear}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Chọn năm" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2025">Năm 2025</SelectItem>
                  <SelectItem value="2024">Năm 2024</SelectItem>
                  <SelectItem value="2023">Năm 2023</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" /> Năm cơ sở
              </label>
              <Select>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Chọn năm cơ sở" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2022">2022 (Mặc định)</SelectItem>
                  <SelectItem value="2021">2021</SelectItem>
                  <SelectItem value="2020">2020</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 md:pt-0">
            <Button
              variant="outline"
              className="gap-2 bg-background"
              onClick={onPreview}
            >
              <FileText className="h-4 w-4" />
              Xem trước
            </Button>
            <Button onClick={onExport} disabled={isExporting} className="gap-2">
              {isExporting ? (
                <>Đang xuất...</>
              ) : (
                <>
                  <FileDown className="h-4 w-4" />
                  Xuất báo cáo
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
