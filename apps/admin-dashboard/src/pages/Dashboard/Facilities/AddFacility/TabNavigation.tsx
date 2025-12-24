import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TabType } from './types';

interface TabNavigationProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  completedTabs: Set<TabType>;
  scope3Enabled?: boolean; // Control Scope 3 visibility
}

const tabs = [
  { id: 'general' as TabType, label: 'Thông tin chung', order: 1 },
  { id: 'scope1' as TabType, label: 'Scope 1', order: 2 },
  { id: 'scope2' as TabType, label: 'Scope 2', order: 3 },
  { id: 'scope3' as TabType, label: 'Scope 3', order: 4 },
  { id: 'overview' as TabType, label: 'Tổng quan', order: 5 },
  { id: 'output' as TabType, label: 'Kết quả', order: 6 },
];

const TabNavigation: React.FC<TabNavigationProps> = ({
  currentTab,
  onTabChange,
  completedTabs,
  scope3Enabled = true,
}) => {
  // Filter tabs based on scope3Enabled
  const visibleTabs = tabs.filter(
    (tab) => scope3Enabled || tab.id !== 'scope3',
  );

  // Calculate progress percentage for the bar
  const currentStepIndex = visibleTabs.findIndex(
    (tab) => tab.id === currentTab,
  );
  const progressPercentage =
    (currentStepIndex / (visibleTabs.length - 1)) * 100;

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
      <div className="w-full px-2 sm:px-4 pb-2 pt-0">
        {/* Progress Bar Background Line */}
        <div className="relative">
          {/* Track */}
          <div className="absolute top-4 left-0 w-full h-[2px] bg-slate-100 rounded-full -z-10"></div>

          {/* Progress Line */}
          <div
            className="absolute top-4 left-0 h-[2px] bg-emerald-500 rounded-full transition-all duration-500 ease-out -z-10"
            style={{ width: `${progressPercentage}%` }}
          ></div>

          <div className="flex justify-between w-full">
            {visibleTabs.map((tab, index) => {
              const currentStepIndex = visibleTabs.findIndex(
                (t) => t.id === currentTab,
              );
              const isActive = tab.id === currentTab;
              const isCompleted = completedTabs.has(tab.id);
              const isPast = index < currentStepIndex;

              const maxCompletedIndex = Math.max(
                ...Array.from(completedTabs).map((tId) =>
                  visibleTabs.findIndex((t) => t.id === tId),
                ),
                -1,
              );

              const isAccessible =
                isCompleted || isActive || index <= maxCompletedIndex + 1;

              return (
                <button
                  key={tab.id}
                  onClick={() => isAccessible && onTabChange(tab.id)}
                  disabled={!isAccessible}
                  className="group flex flex-col items-center focus:outline-none gap-1"
                >
                  <div
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 z-10 bg-white
                      ${
                        isActive
                          ? 'border-emerald-500 text-emerald-600 shadow-[0_0_0_4px_rgba(16,185,129,0.15)] scale-110'
                          : isCompleted || isPast
                            ? 'border-emerald-500 bg-emerald-500 text-white shadow-emerald-200'
                            : 'border-slate-200 text-slate-300 bg-white group-hover:border-slate-300'
                      }
                    `}
                  >
                    {isCompleted || isPast ? (
                      <CheckCircle2 size={16} strokeWidth={3} />
                    ) : (
                      <span
                        className={`text-[10px] font-bold ${isActive ? 'text-emerald-600' : 'text-slate-400'}`}
                      >
                        {index + 1}
                      </span>
                    )}
                  </div>
                  <span
                    className={`
                      text-[10px] sm:text-xs font-bold whitespace-nowrap transition-all duration-300 px-2 py-0.5 rounded-full
                      ${
                        isActive
                          ? 'text-emerald-700 bg-emerald-50/80'
                          : isCompleted || isPast
                            ? 'text-emerald-600/80'
                            : 'text-slate-400'
                      }
                    `}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TabNavigation;
