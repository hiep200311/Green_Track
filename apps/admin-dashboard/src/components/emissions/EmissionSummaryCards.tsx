import { Card, CardContent } from '@/components/ui/card';

interface EmissionData {
  total_co2e: number;
  e_co2?: number;
  e_ch4?: number;
  e_n2o?: number;
  [key: string]: any;
}

interface EmissionSummaryCardsProps {
  data: EmissionData[];
}

export const EmissionSummaryCards = ({ data }: EmissionSummaryCardsProps) => {
  const totals = data.reduce(
    (acc, item) => ({
      co2e: acc.co2e + (item.total_co2e || 0),
      co2: acc.co2 + (item.e_co2 || 0),
      ch4: acc.ch4 + (item.e_ch4 || 0),
      n2o: acc.n2o + (item.e_n2o || 0),
    }),
    { co2e: 0, co2: 0, ch4: 0, n2o: 0 },
  );

  const cards = [
    {
      label: 'TỔNG PHÁT THẢI',
      value: totals.co2e,
      unit: 'tCO₂e',
      color: 'text-rose-600',
    },
    {
      label: 'PHÁT THẢI CO₂',
      value: totals.co2,
      unit: 'tCO₂',
      color: 'text-slate-700',
    },
    {
      label: 'PHÁT THẢI CH₄',
      value: totals.ch4,
      unit: 'tCH₄',
      color: 'text-slate-700',
    },
    {
      label: 'PHÁT THẢI N₂O',
      value: totals.n2o,
      unit: 'tN₂O',
      color: 'text-slate-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <Card key={index} className="shadow-sm border-slate-200">
          <CardContent className="p-6">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
              {card.label}
            </p>
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-bold ${card.color}`}>
                {card.value.toLocaleString('vi-VN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-sm font-medium text-slate-500">
                {card.unit}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
