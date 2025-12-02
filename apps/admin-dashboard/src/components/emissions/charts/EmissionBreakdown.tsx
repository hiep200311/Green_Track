import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface EmissionData {
  name: string;
  total_co2e: number;
  color: string;
  [key: string]: any;
}

interface EmissionBreakdownProps {
  data: EmissionData[];
  totalEmissions: number;
}

export const EmissionBreakdown = ({
  data,
  totalEmissions,
}: EmissionBreakdownProps) => {
  return (
    <Card className="lg:col-span-2 border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          Phân tích chi tiết
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
          {data
            .sort((a, b) => b.total_co2e - a.total_co2e)
            .map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {item.name}
                  </span>
                  <span className="text-slate-500">
                    {((item.total_co2e / totalEmissions) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(item.total_co2e / totalEmissions) * 100}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
};
