import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download } from 'lucide-react';

export const HistoryReportView: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lịch sử xuất báo cáo</CardTitle>
        <CardDescription>
          Danh sách các báo cáo đã được tạo và tải xuống gần đây.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-muted rounded">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium">
                    Báo cáo kiểm kê khí nhà kính 202{4 - i}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Được tạo bởi Admin vào {10 + i}/05/2024
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
