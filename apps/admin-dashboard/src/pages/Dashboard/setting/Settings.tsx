import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CreditCard,
  User,
  Globe,
  FileText,
  Shield,
  Bell,
  Settings as SettingsIcon,
  Users,
} from 'lucide-react';
import BasicInfoTab from '@/components/setting/BasicInfoTab';
import ProfileTab from '@/components/setting/ProfileTab';
import MembersTab from '@/components/setting/MembersTab';
import OrganizationBoundariesTab from '@/components/setting/OrganizationBoundariesTab';
import LogsTab from '@/components/setting/LogsTab';
import SecurityTab from '@/components/setting/SecurityTab';
import NotificationsTab from '@/components/setting/NotificationsTab';
import { PageHeader } from '@/components/layout/PageHeader';

const Settings = () => {
  return (
    <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <PageHeader
        title="Cài đặt"
        description="Quản lý thông tin và cấu hình hệ thống của bạn."
        icon={SettingsIcon}
        iconClassName="bg-slate-800 shadow-slate-800/20"
      />

      <Tabs defaultValue="basic-info" className="space-y-4">
        <TabsList className="w-full justify-start h-auto p-1 bg-muted/20 overflow-x-auto">
          <TabsTrigger
            value="basic-info"
            className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            <CreditCard className="h-4 w-4" />
            Thông tin cơ bản
          </TabsTrigger>
          <TabsTrigger
            value="profile"
            className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            <User className="h-4 w-4" />
            Hồ sơ cá nhân
          </TabsTrigger>
          <TabsTrigger
            value="members"
            className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            <Users className="h-4 w-4" />
            Thành viên
          </TabsTrigger>
          <TabsTrigger
            value="organization"
            className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            <Globe className="h-4 w-4" />
            Ranh giới tổ chức
          </TabsTrigger>
          <TabsTrigger
            value="security"
            className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            <Shield className="h-4 w-4" />
            Bảo mật
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            <Bell className="h-4 w-4" />
            Thông báo
          </TabsTrigger>
          <TabsTrigger
            value="logs"
            className="flex items-center gap-2 px-6 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            <FileText className="h-4 w-4" />
            Nhật ký
          </TabsTrigger>
        </TabsList>

        <TabsContent value="basic-info" className="space-y-4">
          <BasicInfoTab />
        </TabsContent>

        <TabsContent value="profile">
          <ProfileTab />
        </TabsContent>

        <TabsContent value="members">
          <MembersTab />
        </TabsContent>

        <TabsContent value="organization">
          <OrganizationBoundariesTab />
        </TabsContent>

        <TabsContent value="security">
          <SecurityTab />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationsTab />
        </TabsContent>

        <TabsContent value="logs">
          <LogsTab />
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default Settings;
