import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Upload, User, Mail, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';

const ProfileTab = () => {
  const { user, updateProfile } = useAuth();
  const { addNotification } = useNotifications();

  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState<string | null>(user?.avatar || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setName(user.fullName || '');
      setEmail(user.email || '');
      setAvatar(user.avatar || null);
    }
  }, [user]);

  const handleUpdate = async () => {
    console.log('Updating profile:', {
      name,
      email,
      avatar,
    });

    await updateProfile({
      fullName: name,
      email: email,
      avatar: avatar || undefined,
    });

    addNotification({
      title: 'Cập nhật thành công',
      message: 'Thông tin hồ sơ của bạn đã được cập nhật.',
      type: 'success',
    });
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setAvatar(imageUrl);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="border-none shadow-none">
      <CardContent className="space-y-8 p-0">
        {/* Avatar Section */}
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="relative group">
            <Avatar className="h-32 w-32 border-4 border-white shadow-lg">
              <AvatarImage src={avatar || ''} alt="User Avatar" />
              <AvatarFallback className="bg-gradient-to-br from-green-400 to-green-600 text-white text-3xl font-bold">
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
              className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md border hover:bg-gray-50 transition-colors"
              title="Thay đổi ảnh đại diện"
            >
              <Upload className="h-4 w-4 text-gray-600" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleAvatarUpload}
            />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-900">{name}</h3>
            <p className="text-sm text-muted-foreground">
              {user?.role || 'USER'}
            </p>
          </div>
        </div>

        {/* Profile Form */}
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <Label
                htmlFor="name"
                className="text-base font-semibold flex items-center gap-2"
              >
                <User className="h-4 w-4 text-muted-foreground" />
                Họ và tên
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11"
              />
            </div>

            <div className="space-y-3">
              <Label
                htmlFor="role"
                className="text-base font-semibold flex items-center gap-2"
              >
                <Shield className="h-4 w-4 text-muted-foreground" />
                Vai trò
              </Label>
              <Input
                id="role"
                value={user?.role || 'USER'}
                disabled
                className="h-11 bg-gray-50 text-gray-500"
              />
            </div>

            <div className="space-y-3 md:col-span-2">
              <Label
                htmlFor="email"
                className="text-base font-semibold flex items-center gap-2"
              >
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
              />
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t">
            <Button
              className="bg-[#0F172A] hover:bg-[#1E293B] h-11 px-8"
              onClick={handleUpdate}
            >
              Lưu thay đổi
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileTab;
