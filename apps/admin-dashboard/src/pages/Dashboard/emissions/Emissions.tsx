import { useState } from 'react';
import { Filter, Calendar, Factory } from 'lucide-react';
import { EmissionCategory, scopes } from '@/mocks/emissionsData';
import { facilitiesData, Facility } from '@/mocks/facilitiesData';
import DetailView from '../../../components/emissions/DetailView';
import EmissionCard from '../../../components/emissions/EmissionCard';
import { PageHeader } from '@/components/layout/PageHeader';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const EmissionsPage = () => {
  const [selectedCategory, setSelectedCategory] =
    useState<EmissionCategory | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(
    facilitiesData[0] || null,
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString(),
  );

  if (selectedCategory) {
    return (
      <div className="p-6 max-w-[1600px] mx-auto w-full min-w-0">
        <DetailView
          category={selectedCategory}
          onBack={() => setSelectedCategory(null)}
          facility={selectedFacility}
          selectedYear={selectedYear}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-[1600px] mx-auto animate-in fade-in duration-500 w-full min-w-0">
      {/* Page Header */}
      <PageHeader
        title="Khí thải"
        description="Theo dõi và quản lý các nguồn phát thải khí nhà kính"
        icon={Factory}
        iconClassName="bg-emerald-600 shadow-emerald-600/20"
      >
        {/* Year Filter */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-md text-slate-600 border border-slate-100">
            <Calendar className="h-4 w-4" />
            <span className="text-sm font-medium whitespace-nowrap">Năm:</span>
          </div>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-[120px] border-0 focus:ring-0 shadow-none pl-2 font-medium text-slate-700 h-9">
              <SelectValue placeholder="Chọn năm" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="2025" className="cursor-pointer">
                2025
              </SelectItem>
              <SelectItem value="2024" className="cursor-pointer">
                2024
              </SelectItem>
              <SelectItem value="2023" className="cursor-pointer">
                2023
              </SelectItem>
              <SelectItem value="2022" className="cursor-pointer">
                2022
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Facility Filter */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-md text-slate-600 border border-slate-100">
            <Filter className="h-4 w-4" />
            <span className="text-sm font-medium whitespace-nowrap">
              Cơ sở:
            </span>
          </div>
          <Select
            value={selectedFacility?.id || ''}
            onValueChange={(value) => {
              const facility = facilitiesData.find((f) => f.id === value);
              setSelectedFacility(facility || null);
            }}
          >
            <SelectTrigger className="w-[280px] border-0 focus:ring-0 shadow-none pl-2 font-medium text-slate-700 h-9">
              <SelectValue placeholder="Chọn cơ sở" />
            </SelectTrigger>
            <SelectContent align="end" className="min-w-[280px]">
              {facilitiesData.map((f) => (
                <SelectItem key={f.id} value={f.id} className="cursor-pointer">
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {/* Scopes Render */}
      <div className="space-y-10">
        {scopes.map((scope) => (
          <div key={scope.id} className="space-y-5">
            <div className="flex items-center gap-3">
              <h2
                className={`text-xl font-bold ${
                  scope.id === 'scope-1'
                    ? 'text-red-600'
                    : scope.id === 'scope-2'
                      ? 'text-purple-600'
                      : scope.id === 'scope-3'
                        ? 'text-blue-600'
                        : 'text-slate-900'
                }`}
              >
                {scope.title}
              </h2>
              <div className="h-px flex-1 bg-slate-100"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {scope.categories.map((category) => (
                <EmissionCard
                  key={category.id}
                  category={category}
                  headerColor={scope.color}
                  onClick={() => setSelectedCategory(category)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmissionsPage;
