import React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { TabType } from "./types";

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

const TabNavigation: React.FC<TabNavigationProps> = ({ currentTab, onTabChange, completedTabs, scope3Enabled = true }) => {
  // Filter tabs based on scope3Enabled
  const visibleTabs = tabs.filter(tab => scope3Enabled || tab.id !== 'scope3');

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-2 overflow-x-auto py-4">
          {visibleTabs.map((tab, index) => {
            const isActive = currentTab === tab.id;
            const isCompleted = completedTabs.has(tab.id);
            const isAccessible = index === 0 || completedTabs.has(visibleTabs[index - 1].id);

            return (
              <React.Fragment key={tab.id}>
                <button
                  onClick={() => isAccessible && onTabChange(tab.id)}
                  disabled={!isAccessible}
                  className={`
                    flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap transition-all
                    ${isActive 
                      ? 'bg-emerald-600 text-white shadow-md' 
                      : isCompleted 
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
                        : isAccessible
                          ? 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                          : 'bg-slate-50 text-slate-400 cursor-not-allowed'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    {isCompleted ? (
                      <CheckCircle2 size={16} className="text-emerald-600" />
                    ) : (
                      <Circle size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
                    )}
                    <span>{tab.order}. {tab.label}</span>
                  </div>
                </button>
                {index < visibleTabs.length - 1 && (
                  <div className={`h-0.5 w-8 ${isCompleted ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TabNavigation;
