import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CreditCard,
  User,
  Globe,
  Shield,
  Settings as SettingsIcon,
} from 'lucide-react';
import BasicInfoTab from '@/components/setting/BasicInfoTab';
import ProfileTab from '@/components/setting/ProfileTab';
import OrganizationBoundariesTab from '@/components/setting/OrganizationBoundariesTab';
import SecurityTab from '@/components/setting/SecurityTab';
import { PageHeader } from '@/components/layout/PageHeader';

const Settings = () => {
  return (
    <main className="flex-1 space-y-8 p-4 md:p-8 bg-[#F8F9FB] min-h-screen animate-in fade-in duration-500">
      <PageHeader
        title="Thiết lập hệ thống"
        description="Đồng bộ hóa cấu hình và quản trị tài khoản quản trị viên"
        icon={SettingsIcon}
        iconClassName="bg-slate-900 shadow-slate-900/20"
      />

      <div className="bg-white rounded-[2.5rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <Tabs defaultValue="basic-info" className="w-full">
          <div className="px-8 pt-8 border-b border-slate-50">
            <TabsList className="h-auto p-0 bg-transparent gap-8 border-b-0 w-full justify-start overflow-x-auto pb-0">
              {[
                {
                  id: 'basic-info',
                  label: 'Thông tin cơ bản',
                  icon: CreditCard,
                },
                { id: 'profile', label: 'Hồ sơ cá nhân', icon: User },
                { id: 'organization', label: 'Ranh giới tổ chức', icon: Globe },
                { id: 'security', label: 'Bảo mật', icon: Shield },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="flex items-center gap-2 px-0 py-4 bg-transparent data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-slate-900 rounded-none transition-all group"
                >
                  <tab.icon className="h-4 w-4 text-slate-400 group-data-[state=active]:text-slate-900 transition-colors" />
                  <span className="text-sm font-bold text-slate-500 group-data-[state=active]:text-slate-900 transition-colors uppercase tracking-tight">
                    {tab.label}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="p-8">
            <TabsContent
              value="basic-info"
              className="mt-0 focus-visible:ring-0"
            >
              <BasicInfoTab />
            </TabsContent>

            <TabsContent value="profile" className="mt-0 focus-visible:ring-0">
              <ProfileTab />
            </TabsContent>

            <TabsContent
              value="organization"
              className="mt-0 focus-visible:ring-0"
            >
              <OrganizationBoundariesTab />
            </TabsContent>

            <TabsContent value="security" className="mt-0 focus-visible:ring-0">
              <SecurityTab />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </main>
  );
};

export default Settings;
