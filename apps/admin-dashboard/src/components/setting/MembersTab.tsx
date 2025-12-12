import { useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Edit, Trash2, Plus, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const MembersTab = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  // Use useMemo to ensure membership is recalculated only when user changes
  const members = useMemo(() => {
    const currentUserMember = user
      ? {
          id: Number(user.id) || 1,
          name: user.fullName || 'User',
          role: user.role === 'COMPANY_ADMIN' ? 'Admin' : 'User',
          status: user.isActive ? 'Active' : 'Inactive',
          initials: user.fullName
            ? user.fullName
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase()
            : 'U',
          email: user.email,
          avatar: user.avatar,
        }
      : null;

    const otherMembers = [
      {
        id: 2,
        name: 'Nguyen Van A',
        role: 'Editor',
        status: 'Active',
        initials: 'NA',
        email: 'nguyenvana@example.com',
      },
    ];

    return [...(currentUserMember ? [currentUserMember] : []), ...otherMembers];
  }, [user]); // Dependency on user is critical

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* ... search ... */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Tìm kiếm thành viên..."
            className="pl-9 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Plus className="h-4 w-4" />
          Thêm thành viên
        </Button>
      </div>

      <div className="space-y-4">
        {filteredMembers.map((member) => (
          <Card
            key={member.id}
            className="overflow-hidden hover:shadow-md transition-shadow"
          >
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10 bg-blue-600 text-white">
                  <AvatarImage src={(member as any).avatar} />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {member.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium flex items-center gap-2">
                    {member.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {member.email}
                  </div>
                  <div className="flex items-center gap-2 text-sm mt-1">
                    <Badge
                      variant="secondary"
                      className="bg-blue-100 text-blue-700 hover:bg-blue-100 font-normal"
                    >
                      {member.role}
                    </Badge>
                    <span
                      className={`font-medium text-xs ${
                        member.status === 'Active'
                          ? 'text-green-600'
                          : 'text-gray-500'
                      }`}
                    >
                      {member.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-500 hover:text-blue-600"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-gray-500 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MembersTab;
