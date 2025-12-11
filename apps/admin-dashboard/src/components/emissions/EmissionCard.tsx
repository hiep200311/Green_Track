import { Card, CardContent } from '@/components/ui/card';
import { EmissionCategory } from '@/types/emissionsData';

interface EmissionCardProps {
  category: EmissionCategory;
  headerColor: string;
  onClick: () => void;
}

const EmissionCard = ({
  category,
  headerColor,
  onClick,
}: EmissionCardProps) => {
  const Icon = category.icon;
  return (
    <Card
      className="overflow-hidden border-slate-200 shadow-sm hover:shadow-lg transition-all cursor-pointer group h-full flex flex-col"
      onClick={onClick}
    >
      {/* Colored Header with Icon */}
      <div
        className={`${headerColor} p-4 flex items-center text-white transition-colors group-hover:opacity-90 shrink-0`}
      >
        <Icon className="h-6 w-6" />
      </div>
      <CardContent className="p-5 flex flex-col flex-1">
        <div className="flex-1">
          <h3 className="font-bold text-lg text-slate-900 group-hover:text-green-600 transition-colors">
            {category.title}
          </h3>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            {category.description}
          </p>
        </div>
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 shrink-0">
          <span className="text-xs font-medium text-slate-400 uppercase">
            Tổng phát thải
          </span>
          <span className="text-base font-bold text-slate-900">
            {category.value}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmissionCard;
