import { PageHeader } from '@/components/layout/PageHeader';
import { HelpCircle } from 'lucide-react';

const Support = () => {
  return (
    <main className="p-4">
      <PageHeader
        title="Hỗ trợ"
        description="Thông tin hỗ trợ và liên hệ."
        icon={HelpCircle}
        iconClassName="bg-cyan-600 shadow-cyan-600/20"
      />
    </main>
  );
};

export default Support;
