import { Card, CardContent } from '@/components/ui/card';
import { EmissionCategory } from '@/mocks/emissionsData';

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
      className="overflow-hidden border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl transition-all duration-500 cursor-pointer group h-full flex flex-col rounded-[2rem] bg-white relative"
      onClick={onClick}
    >
      <CardContent className="p-6 flex flex-col h-full relative z-10">
        <div className="flex justify-between items-start mb-6">
          <div
            className={`${headerColor} p-3 rounded-2xl text-white shadow-lg shadow-black/5 group-hover:scale-110 transition-transform duration-500`}
          >
            <Icon className="h-6 w-6" />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
              Phát thải
            </p>
            <p className="text-xl font-black text-slate-900 mt-1 tabular-nums">
              {category.value.split(' ')[0]}
            </p>
          </div>
        </div>

        <div className="flex-1">
          <h3 className="font-bold text-lg text-slate-800 group-hover:text-slate-900 transition-colors">
            {category.title}
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed line-clamp-2">
            Phân tích dữ liệu phát thải chi tiết dựa trên các chỉ số hoạt động.
          </p>
        </div>

        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-50">
          <div className="w-1 h-1 rounded-full bg-slate-200 group-hover:bg-slate-400 transition-colors" />
          <span className="text-[10px] font-bold text-slate-300 group-hover:text-slate-500 uppercase tracking-widest transition-colors">
            Xem báo cáo chi tiết
          </span>
        </div>
      </CardContent>

      {/* Subtle Background Glow on Hover */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500 ${headerColor}`}
      />
    </Card>
  );
};

export default EmissionCard;
