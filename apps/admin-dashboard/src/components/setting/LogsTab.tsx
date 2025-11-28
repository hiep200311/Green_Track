import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Calendar, Filter, Search } from "lucide-react";

const LogsTab = () => {
  // Mock data based on the image
  const logs = [
    {
      id: 1,
      user: "Test User",
      role: "Admin",
      action: "Active",
      time: "6 tiếng trước",
      initials: "TU",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Tìm kiếm"
            className="pl-9 bg-white"
          />
        </div>
        <Button variant="outline" className="gap-2 bg-white">
          <Calendar className="h-4 w-4" />
          Ngày và giờ
        </Button>
        <Button variant="outline" className="gap-2 bg-white">
          <Filter className="h-4 w-4" />
          Bộ lọc
        </Button>
      </div>

      <div className="space-y-2">
        {logs.map((log) => (
          <Card key={log.id} className="overflow-hidden">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10 bg-blue-600 text-white">
                  <AvatarFallback className="bg-blue-600 text-white">
                    {log.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{log.user}</span>
                    <Badge
                      variant="secondary"
                      className="bg-blue-100 text-blue-700 hover:bg-blue-100 font-normal text-xs"
                    >
                      {log.role}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {log.action} • {log.time}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default LogsTab;
