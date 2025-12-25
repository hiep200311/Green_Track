import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Upload,
  User,
  Mail,
  CheckCircle2,
  AlertCircle,
  Fingerprint,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/auth.service';

import { API_BASE_URL } from '@/services/api';

const ProfileTab = () => {
  const { user, updateProfile } = useAuth();

  // Initialize state from global auth user
  const [name, setName] = useState(user?.fullName || '');
  const [googleEmail, setGoogleEmail] = useState(user?.googleEmail || '');
  const [avatar, setAvatar] = useState<string | null>(user?.avatar || null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if user changes (e.g. initial load)
  useEffect(() => {
    if (user) {
      setName(user.fullName || '');
      setGoogleEmail(user.googleEmail || '');
      if (!avatarFile) {
        setAvatar(user.avatar || null);
      }
    }
  }, [user, avatarFile]);

  const handleUpdate = async () => {
    const loadingToastId = toast.loading('Đang lưu hồ sơ...', {
      description: 'Hệ thống đang đồng bộ hóa thông tin cá nhân của bạn.',
    });

    setLoading(true);
    try {
      let avatarUrl = avatar;

      // Upload new avatar if selected
      if (avatarFile) {
        try {
          avatarUrl = await authService.uploadAvatar(avatarFile);
        } catch (uploadError) {
          console.error('Avatar upload failed', uploadError);
          toast.error('Lỗi tải ảnh', {
            description: 'Không thể tải ảnh đại diện lên.',
          });
          // Continue updating profile without new avatar
        }
      }

      const updatedUser = await updateProfile({
        fullName: name,
        avatar: avatarUrl || undefined,
        googleEmail: googleEmail,
      });

      // Force refresh user from context
      if (avatarUrl && updatedUser) {
        setAvatar(updatedUser.avatar || avatarUrl);
      }

      toast.dismiss(loadingToastId);
      toast.success('Thao tác thành công', {
        description: 'Hồ sơ cá nhân và ảnh đại diện đã được cập nhật.',
        icon: (
          <div className="w-11 h-11 bg-emerald-50 rounded-[1.25rem] flex items-center justify-center border border-emerald-100/30 shadow-sm shrink-0">
            <CheckCircle2
              className="text-emerald-600"
              size={22}
              strokeWidth={2.5}
            />
          </div>
        ),
      });
      // Clear file selection after success
      setAvatarFile(null);
    } catch (error) {
      console.error('Update failed', error);
      toast.dismiss(loadingToastId);
      toast.error('Lỗi cập nhật', {
        description: 'Phát hiện sự cố khi lưu hồ sơ. Vui lòng kiểm tra lại.',
        icon: (
          <div className="w-10 h-10 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100/30 shadow-sm">
            <AlertCircle size={18} className="text-rose-500" />
          </div>
        ),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setAvatar(imageUrl);
      setAvatarFile(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="border-0 shadow-none bg-transparent animate-in fade-in duration-700">
      <CardContent className="space-y-12 p-0">
        <div className="relative overflow-hidden flex flex-col sm:flex-row items-center gap-8 p-10 bg-slate-900 rounded-[3rem] shadow-2xl shadow-slate-200">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/10 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />

          <div className="relative group shrink-0 animate-in zoom-in duration-1000 ease-out">
            <div className="absolute inset-x-0 inset-y-0 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 opacity-20 blur-md group-hover:opacity-40 transition-opacity duration-500" />
            <Avatar className="h-28 w-28 border-4 border-slate-800 shadow-2xl transition-all duration-700 group-hover:scale-105 group-hover:rotate-1 relative z-10">
              <AvatarImage
                src={
                  avatar?.startsWith('/')
                    ? `${API_BASE_URL}${avatar}`
                    : avatar || ''
                }
                alt="User Avatar"
                className="object-cover"
              />
              <AvatarFallback className="bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 text-white text-3xl font-black">
                {name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <button
              onClick={triggerFileInput}
              className="absolute -bottom-1 -right-1 z-20 p-2.5 bg-white rounded-2xl shadow-xl border-0 hover:bg-slate-50 hover:scale-110 active:scale-95 transition-all text-slate-900 group/btn"
              title="Thay đổi ảnh đại diện"
            >
              <Upload className="h-4 w-4" strokeWidth={2.5} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleAvatarUpload}
            />
          </div>

          <div className="relative z-10 text-center sm:text-left animate-in fade-in slide-in-from-left-8 duration-1000 delay-300 fill-mode-both">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-1">
                Identity Profile
              </span>
              <h3 className="text-4xl font-black text-white uppercase tracking-tighter leading-none mb-2">
                {name || 'Quản trị viên'}
              </h3>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <div className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg backdrop-blur-md">
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none">
                    {user?.role?.replace('COMPANY_', '') || 'SYS_AUTH'}
                  </p>
                </div>
                <span className="h-1 w-1 rounded-full bg-slate-700" />
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">
                    Thành viên chính thức
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-2">
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
              Thông tin nhân sự
            </h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              Cấu hình thông tin danh tính để xác thực các hành động trên hệ
              thống.
            </p>
          </div>

          <div className="lg:col-span-8 grid gap-8 grid-cols-1 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="name"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Họ và tên đầy đủ
              </Label>
              <div className="relative">
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 bg-white border-slate-100 rounded-xl focus:ring-0 focus:border-slate-300 shadow-sm pl-11 text-sm font-medium"
                />
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="role"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Quyền hạn hệ thống
              </Label>
              <div className="relative">
                <Input
                  id="role"
                  value={user?.role || ''}
                  disabled
                  className="h-12 bg-slate-50 text-slate-400 border-slate-100 rounded-xl border-dashed cursor-not-allowed font-bold pl-11"
                />
                <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-200" />
              </div>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label
                htmlFor="email"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Địa chỉ Email liên hệ
              </Label>
              <Input
                id="email"
                type="email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                className="h-11"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-10 border-t border-slate-50">
          <Button
            className="bg-slate-900 hover:bg-black text-white h-12 px-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-slate-200 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-30"
            onClick={handleUpdate}
            disabled={loading}
          >
            {loading ? 'Đang đồng bộ...' : 'Lưu thay đổi hồ sơ'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileTab;
