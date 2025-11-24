import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { pieChartData } from "../../data/analyticsData";

export const SourceBreakdownChart = () => {
  return (
    <Card className="md:col-span-3 border-slate-100 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-900">
          Nguồn phát thải (Source Breakdown)
        </CardTitle>
        <CardDescription>
          Phân bổ tỷ lệ phát thải theo 3 phạm vi (Scopes).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full flex items-center justify-center relative z-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={110}
                paddingAngle={5}
                dataKey="value"
                cornerRadius={6}
              >
                {pieChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    strokeWidth={0}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
              />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                wrapperStyle={{ paddingTop: "20px", fontSize: "12px" }}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Center Text for Donut */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-slate-900">1000</span>
            <span className="text-xs text-slate-500 uppercase tracking-wider">
              Total tCO₂e
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
