import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { EmissionCategory, scopes } from '@/mocks/emissionsData';
import DetailView from '../../../components/emissions/DetailView';
import EmissionCard from '../../../components/emissions/EmissionCard';

const EmissionsPage = () => {
  const [selectedCategory, setSelectedCategory] =
    useState<EmissionCategory | null>(null);

  if (selectedCategory) {
    return (
      <div className="p-6 max-w-[1600px] mx-auto w-full min-w-0">
        <DetailView
          category={selectedCategory}
          onBack={() => setSelectedCategory(null)}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-[1600px] mx-auto animate-in fade-in duration-500 w-full min-w-0">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Khí thải
        </h1>
        <p className="text-slate-500">
          Theo dõi và quản lý các nguồn phát thải khí nhà kính
        </p>
      </div>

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

        {/* Scope 3 (Empty State) */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-blue-600">Phạm vi 3</h2>
            <div className="h-px flex-1 bg-slate-100"></div>
          </div>
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-12 flex flex-col items-center justify-center text-slate-500 gap-3 hover:bg-slate-50 transition-colors cursor-default">
            <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
              <Search className="h-6 w-6 text-slate-400" />
            </div>
            <p className="font-medium">Chưa có dữ liệu cho Phạm vi 3</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmissionsPage;
