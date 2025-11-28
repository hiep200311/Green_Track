import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Bell, Mail, AlertTriangle } from "lucide-react";

const NotificationsTab = () => {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cấu hình thông báo</CardTitle>
          <CardDescription>
            Chọn loại thông báo bạn muốn nhận qua email.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-start space-x-4">
            <Mail className="mt-1 h-5 w-5 text-muted-foreground" />
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Email cảnh báo</Label>
                <Switch
                  checked={emailAlerts}
                  onCheckedChange={setEmailAlerts}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Nhận email khi có cảnh báo quan trọng về khí thải hoặc vượt
                ngưỡng.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <Bell className="mt-1 h-5 w-5 text-muted-foreground" />
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">
                  Báo cáo hàng tuần
                </Label>
                <Switch
                  checked={weeklyReports}
                  onCheckedChange={setWeeklyReports}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Nhận tóm tắt hoạt động và số liệu thống kê vào mỗi thứ Hai.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <AlertTriangle className="mt-1 h-5 w-5 text-muted-foreground" />
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">
                  Cảnh báo bảo mật
                </Label>
                <Switch
                  checked={securityAlerts}
                  onCheckedChange={setSecurityAlerts}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Nhận thông báo về các hoạt động đăng nhập bất thường.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotificationsTab;
