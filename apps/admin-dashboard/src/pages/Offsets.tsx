import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Leaf } from 'lucide-react';

import { PageHeader } from '@/components/layout/PageHeader';
import { useNotifications } from '@/contexts/NotificationContext';

const Offsets = () => {
  const { addNotification } = useNotifications();
  return (
    <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
      <PageHeader
        title="Bù trừ phát thải"
        description="Quản lý các dự án và chứng chỉ bù trừ carbon của bạn."
        icon={Leaf}
        iconClassName="bg-green-600 shadow-green-600/20"
      >
        <Button
          size="sm"
          className="h-8 gap-1"
          onClick={() => {
            addNotification({
              title: 'Mua tín chỉ',
              message: 'Đang chuyển hướng đến trang mua tín chỉ...',
              type: 'success',
            });
          }}
        >
          <Leaf className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
            Mua tín chỉ
          </span>
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Dự án bù trừ</CardTitle>
          <CardDescription>
            Quản lý các dự án và chứng chỉ bù trừ carbon của bạn.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="p-4 rounded-full bg-muted/50 mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="w-10 h-10 text-muted-foreground"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold">Chưa có dự án bù trừ</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-2">
              Bạn chưa tham gia dự án bù trừ carbon nào. Khám phá các dự án xanh
              để trung hòa lượng khí thải của bạn.
            </p>
            <Button
              className="mt-6"
              variant="outline"
              onClick={() => {
                addNotification({
                  title: 'Khám phá dự án',
                  message: 'Chức năng đang được phát triển',
                  type: 'info',
                });
              }}
            >
              Khám phá dự án
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
};

export default Offsets;
