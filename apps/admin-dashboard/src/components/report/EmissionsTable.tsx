import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { emissionsData } from '@/mocks/dashboardData';
import { ArrowUpRight, CloudFog } from 'lucide-react';

export const EmissionsTable = () => {
  const emissionGases = Object.keys(emissionsData);

  // Calculate total if needed, but for now we use the static data which has totals
  // We can highlight the "Tổng CO2e" row

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-muted/30">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CloudFog className="h-5 w-5 text-primary" />
              Tổng hợp phát thải khí nhà kính
            </CardTitle>
            <CardDescription>
              Chi tiết phát thải theo từng loại khí (Đơn vị: tấn CO₂e)
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">1,250.75</div>
            <div className="text-xs text-muted-foreground flex items-center justify-end gap-1">
              Tổng tCO₂e <ArrowUpRight className="h-3 w-3 text-red-500" />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-[150px]">Loại khí</TableHead>
              <TableHead className="text-right font-bold text-primary">
                Tổng CO₂e
              </TableHead>
              <TableHead className="text-right">CO₂</TableHead>
              <TableHead className="text-right">CH₄</TableHead>
              <TableHead className="text-right">N₂O</TableHead>
              <TableHead className="text-right">HFCs</TableHead>
              <TableHead className="text-right">PFCs</TableHead>
              <TableHead className="text-right">SF₆</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {emissionGases.map((gas) => {
              const isTotalRow = gas === 'Tổng CO₂e';
              return (
                <TableRow
                  key={gas}
                  className={
                    isTotalRow
                      ? 'bg-primary/5 font-semibold hover:bg-primary/10'
                      : ''
                  }
                >
                  <TableCell className="font-medium">
                    {gas === 'Tổng CO₂e' ? 'TỔNG CỘNG' : gas}
                  </TableCell>
                  <TableCell className="text-right font-bold text-primary">
                    {emissionsData[gas].total}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {emissionsData[gas].co2}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {emissionsData[gas].ch4}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {emissionsData[gas].n2o}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {emissionsData[gas].hfcs}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {emissionsData[gas].pfcs}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {emissionsData[gas].sf6}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
