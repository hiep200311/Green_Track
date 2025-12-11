import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { scopeData } from '@/types/dashboardData';
import { Layers } from 'lucide-react';

export const ScopeBreakdown = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          Chi tiết phát thải theo Phạm vi (Scopes)
        </CardTitle>
        <CardDescription>
          Phân tích chi tiết các nguồn phát thải theo từng phạm vi hoạt động
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {scopeData.map((scope, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                <div>
                  <h3 className="font-semibold text-lg">{scope.scope}</h3>
                  <p className="text-sm text-muted-foreground">
                    {scope.description}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold text-primary">
                    {scope.total.toFixed(2)}
                  </span>
                  <span className="text-xs text-muted-foreground ml-1">
                    tCO₂e
                  </span>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nguồn phát thải</TableHead>
                    <TableHead className="text-right">
                      Lượng phát thải (tCO₂e)
                    </TableHead>
                    <TableHead className="text-right">Tỷ trọng</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scope.categories.map((category, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{category.name}</TableCell>
                      <TableCell className="text-right font-medium">
                        {category.value.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {scope.total > 0
                          ? ((category.value / scope.total) * 100).toFixed(1)
                          : 0}
                        %
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
