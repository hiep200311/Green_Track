import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Lock,
  ShieldCheck,
  Fingerprint,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { authService } from '@/services/auth.service';

const SecurityTab = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Thiếu thông tin', {
        description: 'Vui lòng điền đầy đủ các trường mật khẩu.',
        icon: (
          <div className="w-10 h-10 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100/30 shadow-sm">
            <AlertCircle size={18} className="text-rose-500" />
          </div>
        ),
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Xác nhận không khớp', {
        description: 'Mật khẩu mới và xác nhận mật khẩu không trùng khớp.',
        icon: (
          <div className="w-10 h-10 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100/30 shadow-sm">
            <AlertCircle size={18} className="text-rose-500" />
          </div>
        ),
      });
      return;
    }

    const loadingToastId = toast.loading('Đang xử lý...', {
      description: 'Hệ thống đang thay đổi mật khẩu quản trị viên.',
    });

    try {
      await authService.changePassword({
        currentPassword,
        newPassword,
      });

      toast.dismiss(loadingToastId);
      toast.success(
        <div className="flex flex-col gap-1 pr-2">
          <h4 className="text-[13px] font-black text-slate-900 uppercase tracking-tight leading-none">
            Đã cập nhật mật khẩu
          </h4>
          <p className="text-[11px] font-medium text-slate-500 leading-relaxed">
            Mật khẩu truy cập đã được thay đổi thành công.
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
              {new Date().toLocaleTimeString('vi-VN')}
            </span>
          </div>
        </div>,
        {
          icon: (
            <div className="w-11 h-11 bg-emerald-50 rounded-[1.25rem] flex items-center justify-center border border-emerald-100/30 shadow-sm animate-in zoom-in duration-500 shrink-0">
              <CheckCircle2
                className="text-emerald-600"
                size={22}
                strokeWidth={2.5}
              />
            </div>
          ),
          description: '',
        },
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Change password failed', error);
      toast.dismiss(loadingToastId);
      toast.error('Lỗi thay đổi mật khẩu', {
        description:
          error.response?.data?.message ||
          'Không thể thay đổi mật khẩu. Vui lòng thử lại.',
        icon: (
          <div className="w-10 h-10 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100/30 shadow-sm">
            <AlertCircle size={18} className="text-rose-500" />
          </div>
        ),
      });
    }
  };

  const inputClass =
    'h-12 bg-white border-slate-100 rounded-xl transition-all duration-300 focus:ring-0 focus:border-slate-300 shadow-sm pl-11 text-sm font-medium';

  return (
    <div className="space-y-12">
      <div className="flex items-center gap-4 p-6 bg-slate-50/50 rounded-3xl border border-slate-100/50">
        <div className="p-3 bg-white rounded-2xl shadow-sm text-slate-400">
          <Lock className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
            Bảo mật tài khoản
          </p>
          <p className="text-sm font-bold text-slate-900">
            Quản lý cơ chế xác thực và quyền truy cập hệ thống
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-2">
          <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
            Cấp lại mật khẩu
          </h3>
          <p className="text-xs text-slate-400 font-medium leading-relaxed">
            Chúng tôi khuyên bạn nên thay đổi mật khẩu ít nhất 3 tháng một lần
            để đảm bảo an toàn.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-2">
            <Label
              htmlFor="current-password"
              title="current"
              className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
            >
              Mật khẩu hiện tại
            </Label>
            <div className="relative">
              <Input
                id="current-password"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass}
              />
              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <button
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
              >
                {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="new-password"
                title="new"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Mật khẩu mới
              </Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass}
                />
                <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <button
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="confirm-password"
                title="confirm"
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1"
              >
                Xác nhận mật khẩu
              </Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                />
                <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                <button
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              onClick={handlePasswordChange}
              className="bg-slate-900 hover:bg-black text-white h-12 px-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-slate-200 transition-all hover:scale-[1.02] active:scale-95"
            >
              Cập nhật mật khẩu mới
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityTab;
