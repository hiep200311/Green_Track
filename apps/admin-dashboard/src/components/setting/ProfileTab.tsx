import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Upload, User, Mail, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const ProfileTab = () => {
  const { user, updateProfile } = useAuth();

  // Initialize state from global auth user
  const [name, setName] = useState(user?.fullName || '');
  const [googleEmail, setGoogleEmail] = useState(user?.googleEmail || '');
  const [avatar, setAvatar] = useState<string | null>(user?.avatar || null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if user changes (e.g. initial load)
  useEffect(() => {
    if (user) {
      setName(user.fullName || '');
      setGoogleEmail(user.googleEmail || '');
      setAvatar(user.avatar || null);
    }
  }, [user]);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await updateProfile({
        fullName: name,
        googleEmail: googleEmail,
        avatar: avatar || undefined,
      });
      alert('Cập nhật hồ sơ thành công!');
    } catch (error) {
      console.error('Update failed', error);
      alert('Cập nhật thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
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
            <h3 className="text-xl font-bold text-gray-900">
              {name || 'User'}
            </h3>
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
                value={user?.role || ''}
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
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                className="h-11"
              />
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t">
            <Button
              className="bg-[#0F172A] hover:bg-[#1E293B] h-11 px-8"
              onClick={handleUpdate}
              disabled={loading}
            >
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileTab;
