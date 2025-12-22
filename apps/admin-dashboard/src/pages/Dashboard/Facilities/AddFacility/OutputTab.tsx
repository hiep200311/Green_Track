import React, { useEffect, useState } from 'react';
import { FileBarChart, PieChart, TrendingUp } from 'lucide-react';
import { EmissionResults } from './types';

interface EmissionSourceDetail {
  sourceName: string;
  category: string;
  emissionCo2e: number;
  percentage: number;
}

interface EmissionOutputData {
  ghgReportId: string;
  facilityName: string;
  reportYear: number;
  scope1Details: {
    stationaryCombustion: EmissionSourceDetail[];
    mobileCombustion: EmissionSourceDetail[];
    refrigerantLeakage: EmissionSourceDetail[];
    wastewater: EmissionSourceDetail[];
  };
  scope2Details: {
    electricity: EmissionSourceDetail[];
  };
  scope3Details: {
    indirectEmissions: EmissionSourceDetail[];
  };
  scope1Total: number;
  scope2Total: number;
  scope3Total: number;
  total: number;
  stationaryTotal: number;
  mobileTotal: number;
  fugitiveTotal: number;
  wastewaterTotal: number;
  electricityTotal: number;
  scope1Percentage: number;
  scope2Percentage: number;
  scope3Percentage: number;
}

interface OutputTabProps {
  results?: EmissionResults; // Make optional
  ghgReportId?: string;
}

const SectionCard: React.FC<{
  title: string;
  subtitle?: string;
  icon: any;
  children: React.ReactNode;
}> = ({ title, subtitle, icon: Icon, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const OutputTab: React.FC<OutputTabProps> = ({ results, ghgReportId }) => {
  const [outputData, setOutputData] = useState<EmissionOutputData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ghgReportId) {
      fetchOutputData();
    }
  }, [ghgReportId]);

  const fetchOutputData = async () => {
    if (!ghgReportId) return;

    setLoading(true);
    setError(null);
    try {
      // Smart API base URL detection
      const getApiBaseUrl = (): string => {
        const envApiUrl = import.meta.env.VITE_API_BASE_URL;
        if (envApiUrl && envApiUrl !== 'http://localhost:3000') {
          return envApiUrl;
        }
        const hostname = window.location.hostname;
        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
          // Always use HTTP for API in development
          let apiHostname = hostname;
          if (hostname.includes('devtunnels.ms') || hostname.includes('-')) {
            apiHostname = hostname.replace(/-\d+\./, '-3000.');
          }
          return `http://${apiHostname}:3000`;
        }
        return 'http://localhost:3000';
      };

      const apiBaseUrl = getApiBaseUrl();
      const response = await fetch(
        `${apiBaseUrl}/api/v1/ghg-reports/${ghgReportId}/output`,
      );
      if (response.ok) {
        const data = await response.json();
        setOutputData(data);
      } else {
        throw new Error('Không thể tải dữ liệu báo cáo');
      }
    } catch (error: any) {
      console.error('Failed to fetch output data:', error);
      setError(error.message || 'Lỗi khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  // Tạo default empty data structure
  const emptyData = {
    scope1Total: 0,
    scope2Total: 0,
    scope3Total: 0,
    total: 0,
    stationaryTotal: 0,
    mobileTotal: 0,
    fugitiveTotal: 0,
    wastewaterTotal: 0,
    electricityTotal: 0,
    scope1Details: {
      stationaryCombustion: [],
      mobileCombustion: [],
      refrigerantLeakage: [],
      wastewater: [],
    },
    scope2Details: { electricity: [] },
    scope3Details: { indirectEmissions: [] },
  };

  // Priority: 1. API data, 2. results prop, 3. empty defaults
  const displayData =
    outputData ||
    (results
      ? {
          scope1Total: results.scope1Total ?? 0,
          scope2Total: results.scope2Total ?? 0,
          scope3Total: results.scope3Total ?? 0,
          total: results.total ?? 0,
          stationaryTotal: results.fixed ?? 0,
          mobileTotal: results.mobile ?? 0,
          fugitiveTotal: results.fugitive ?? 0,
          wastewaterTotal: results.wastewater ?? 0,
          electricityTotal: results.scope2Total ?? 0,
          scope1Details: {
            stationaryCombustion: [],
            mobileCombustion: [],
            refrigerantLeakage: [],
            wastewater: [],
          },
          scope2Details: { electricity: [] },
          scope3Details: { indirectEmissions: [] },
        }
      : emptyData);

  // Tạo dữ liệu cho pie chart
  const pieData = [
    {
      name: 'Đốt cháy cố định',
      value: displayData.stationaryTotal,
      color: '#f97316',
    },
    {
      name: 'Đốt cháy di động',
      value: displayData.mobileTotal,
      color: '#fb923c',
    },
    {
      name: 'Rò rỉ môi chất lạnh',
      value: displayData.fugitiveTotal,
      color: '#fdba74',
    },
    {
      name: 'Nước thải sinh hoạt',
      value: displayData.wastewaterTotal,
      color: '#fed7aa',
    },
    {
      name: 'Điện lưới quốc gia',
      value: displayData.electricityTotal,
      color: '#10b981',
    },
    {
      name: 'Scope 3 (Gián tiếp khác)',
      value: displayData.scope3Total,
      color: '#8b5cf6',
    },
  ].filter((item) => item.value > 0);

  // Tính tổng để vẽ pie chart
  const total = displayData.total || 0.0001; // Tránh chia cho 0

  // SVG Pie Chart
  const renderPieChart = () => {
    let cumulativePercentage = 0;

    return (
      <svg viewBox="0 0 200 200" className="w-64 h-64 mx-auto">
        {pieData.map((slice, index) => {
          const percentage = (slice.value / total) * 100;
          const startAngle = (cumulativePercentage / 100) * 360;
          const endAngle = ((cumulativePercentage + percentage) / 100) * 360;

          const x1 = 100 + 90 * Math.cos((Math.PI * startAngle) / 180);
          const y1 = 100 + 90 * Math.sin((Math.PI * startAngle) / 180);
          const x2 = 100 + 90 * Math.cos((Math.PI * endAngle) / 180);
          const y2 = 100 + 90 * Math.sin((Math.PI * endAngle) / 180);

          const largeArcFlag = percentage > 50 ? 1 : 0;

          const pathData = [
            `M 100 100`,
            `L ${x1} ${y1}`,
            `A 90 90 0 ${largeArcFlag} 1 ${x2} ${y2}`,
            `Z`,
          ].join(' ');

          cumulativePercentage += percentage;

          return (
            <path
              key={index}
              d={pathData}
              fill={slice.color}
              stroke="white"
              strokeWidth="2"
            />
          );
        })}
        <circle cx="100" cy="100" r="50" fill="white" />
        <text
          x="100"
          y="95"
          textAnchor="middle"
          className="text-2xl font-bold fill-slate-700"
        >
          {(displayData.total ?? 0).toFixed(1)}
        </text>
        <text
          x="100"
          y="110"
          textAnchor="middle"
          className="text-xs fill-slate-500"
        >
          tCO₂e
        </text>
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        <span className="ml-3 text-slate-600">Đang tải dữ liệu...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700 max-w-md">
          <p className="font-medium">❌ Lỗi tải dữ liệu</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      </div>
    );
  }

  // If no data at all, show empty state
  if (!outputData && !results) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center max-w-md">
          <p className="text-slate-600 font-medium">
            Chưa có dữ liệu phát thải
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Vui lòng nhập dữ liệu ở các tab Scope 1, 2, 3 trước khi xem kết quả.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionCard
        title="Kết quả kiểm kê khí nhà kính"
        subtitle="Tổng hợp phát thải theo Scope 1, Scope 2 & Scope 3"
        icon={FileBarChart}
      >
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-5 shadow-sm">
            <p className="text-xs font-semibold text-orange-600 uppercase mb-1">
              Scope 1
            </p>
            <p className="text-3xl font-bold text-orange-700">
              {(displayData.scope1Total ?? 0).toFixed(2)}
            </p>
            <p className="text-xs text-orange-600 mt-1">tCO₂e</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-lg p-5 shadow-sm">
            <p className="text-xs font-semibold text-emerald-600 uppercase mb-1">
              Scope 2
            </p>
            <p className="text-3xl font-bold text-emerald-700">
              {(displayData.scope2Total ?? 0).toFixed(2)}
            </p>
            <p className="text-xs text-emerald-600 mt-1">tCO₂e</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-5 shadow-sm">
            <p className="text-xs font-semibold text-purple-600 uppercase mb-1">
              Scope 3
            </p>
            <p className="text-3xl font-bold text-purple-700">
              {(displayData.scope3Total ?? 0).toFixed(2)}
            </p>
            <p className="text-xs text-purple-600 mt-1">tCO₂e</p>
          </div>
          <div className="bg-gradient-to-br from-slate-700 to-slate-800 text-white rounded-lg p-5 shadow-md">
            <p className="text-xs font-semibold uppercase mb-1">
              Tổng phát thải
            </p>
            <p className="text-3xl font-bold">
              {(displayData.total ?? 0).toFixed(2)}
            </p>
            <p className="text-xs mt-1 opacity-80">tCO₂e</p>
          </div>
        </div>

        {/* Pie Chart + Legend */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Pie Chart */}
          <div className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <PieChart className="text-emerald-600" size={20} />
              <h4 className="font-bold text-slate-800">Phân bố phát thải</h4>
            </div>
            {renderPieChart()}
          </div>

          {/* Legend */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="text-emerald-600" size={20} />
              <h4 className="font-bold text-slate-800">Chi tiết theo nguồn</h4>
            </div>
            <div className="space-y-3">
              {pieData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-slate-700">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-800">
                      {(item.value ?? 0).toFixed(2)} tCO₂e
                    </p>
                    <p className="text-xs text-slate-500">
                      {(((item.value ?? 0) / total) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Table - CHỈ HIỂN THỊ CÁC NGUỒN ĐÃ NHẬP LIỆU */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-emerald-600 text-white font-semibold">
              <tr>
                <th className="p-3 w-16">STT</th>
                <th className="p-3">Nguồn phát thải</th>
                <th className="p-3 text-right">Kết quả (tCO₂e)</th>
                <th className="p-3 text-right w-32">Phần trăm (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Scope 1 Header */}
              <tr className="bg-slate-50 font-bold text-slate-800">
                <td className="p-3">I</td>
                <td className="p-3">Phạm vi 1 (Phát thải trực tiếp)</td>
                <td className="p-3 text-right text-orange-600 font-bold">
                  {(displayData.scope1Total ?? 0).toFixed(2)}
                </td>
                <td className="p-3 text-right text-orange-600 font-bold">
                  {total > 0
                    ? (((displayData.scope1Total ?? 0) / total) * 100).toFixed(
                        1,
                      )
                    : 0}
                  %
                </td>
              </tr>

              {/* Nguồn đốt cháy cố định - CHỈ HIỂN THỊ NẾU CÓ DỮ LIỆU */}
              {displayData.stationaryTotal > 0 && (
                <>
                  <tr className="bg-slate-50/50">
                    <td className="p-3 pl-6" colSpan={4}>
                      <span className="text-sm font-semibold text-slate-700 italic">
                        Nguồn đốt cháy cố định
                      </span>
                    </td>
                  </tr>
                  {outputData?.scope1Details.stationaryCombustion.map(
                    (item, idx) => (
                      <tr
                        key={`stationary-${idx}`}
                        className="hover:bg-slate-50"
                      >
                        <td className="p-3 pl-10 text-slate-500">{idx + 1}</td>
                        <td className="p-3 pl-12">- {item.sourceName}</td>
                        <td className="p-3 text-right">
                          {(item.emissionCo2e ?? 0).toFixed(2)}
                        </td>
                        <td className="p-3 text-right text-slate-400">
                          {(item.percentage ?? 0).toFixed(1)}%
                        </td>
                      </tr>
                    ),
                  )}
                </>
              )}

              {/* Nguồn đốt cháy di động - CHỈ HIỂN THỊ NẾU CÓ DỮ LIỆU */}
              {displayData.mobileTotal > 0 && (
                <>
                  <tr className="bg-slate-50/50">
                    <td className="p-3 pl-6" colSpan={4}>
                      <span className="text-sm font-semibold text-slate-700 italic">
                        Nguồn đốt cháy di động
                      </span>
                    </td>
                  </tr>
                  {outputData?.scope1Details.mobileCombustion.map(
                    (item, idx) => (
                      <tr key={`mobile-${idx}`} className="hover:bg-slate-50">
                        <td className="p-3 pl-10 text-slate-500">{idx + 1}</td>
                        <td className="p-3 pl-12">- {item.sourceName}</td>
                        <td className="p-3 text-right">
                          {(item.emissionCo2e ?? 0).toFixed(2)}
                        </td>
                        <td className="p-3 text-right text-slate-400">
                          {(item.percentage ?? 0).toFixed(1)}%
                        </td>
                      </tr>
                    ),
                  )}
                </>
              )}

              {/* Nguồn phát tán rò rỉ - CHỈ HIỂN THỊ NẾU CÓ DỮ LIỆU */}
              {displayData.fugitiveTotal > 0 && (
                <>
                  <tr className="bg-slate-50/50">
                    <td className="p-3 pl-6" colSpan={4}>
                      <span className="text-sm font-semibold text-slate-700 italic">
                        Nguồn thải phát tán (rò rỉ)
                      </span>
                    </td>
                  </tr>
                  {outputData?.scope1Details.refrigerantLeakage.map(
                    (item, idx) => (
                      <tr
                        key={`refrigerant-${idx}`}
                        className="hover:bg-slate-50"
                      >
                        <td className="p-3 pl-10 text-slate-500">{idx + 1}</td>
                        <td className="p-3 pl-12">- {item.sourceName}</td>
                        <td className="p-3 text-right">
                          {(item.emissionCo2e ?? 0).toFixed(2)}
                        </td>
                        <td className="p-3 text-right text-slate-400">
                          {(item.percentage ?? 0).toFixed(1)}%
                        </td>
                      </tr>
                    ),
                  )}
                </>
              )}

              {/* Xử lý nước thải - CHỈ HIỂN THỊ NẾU CÓ DỮ LIỆU */}
              {displayData.wastewaterTotal > 0 && (
                <>
                  <tr className="bg-slate-50/50">
                    <td className="p-3 pl-6" colSpan={4}>
                      <span className="text-sm font-semibold text-slate-700 italic">
                        Xử lý nước thải
                      </span>
                    </td>
                  </tr>
                  {outputData?.scope1Details.wastewater.map((item, idx) => (
                    <tr key={`wastewater-${idx}`} className="hover:bg-slate-50">
                      <td className="p-3 pl-10 text-slate-500">{idx + 1}</td>
                      <td className="p-3 pl-12">- {item.sourceName}</td>
                      <td className="p-3 text-right">
                        {(item.emissionCo2e ?? 0).toFixed(2)}
                      </td>
                      <td className="p-3 text-right text-slate-400">
                        {(item.percentage ?? 0).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </>
              )}

              {/* Scope 2 Header */}
              <tr className="bg-slate-50 font-bold text-slate-800">
                <td className="p-3">II</td>
                <td className="p-3">Phạm vi 2 (Phát thải gián tiếp)</td>
                <td className="p-3 text-right text-emerald-600 font-bold">
                  {(displayData.scope2Total ?? 0).toFixed(2)}
                </td>
                <td className="p-3 text-right text-emerald-600 font-bold">
                  {total > 0
                    ? (((displayData.scope2Total ?? 0) / total) * 100).toFixed(
                        1,
                      )
                    : 0}
                  %
                </td>
              </tr>

              {/* Điện - CHỈ HIỂN THỊ NẾU CÓ DỮ LIỆU */}
              {displayData.electricityTotal > 0 && (
                <>
                  {outputData?.scope2Details.electricity.map((item, idx) => (
                    <tr
                      key={`electricity-${idx}`}
                      className="hover:bg-slate-50"
                    >
                      <td className="p-3 pl-8 text-slate-500">{idx + 1}</td>
                      <td className="p-3 pl-10">- {item.sourceName}</td>
                      <td className="p-3 text-right">
                        {(item.emissionCo2e ?? 0).toFixed(2)}
                      </td>
                      <td className="p-3 text-right text-slate-400">
                        {(item.percentage ?? 0).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </>
              )}

              {/* Scope 3 Header */}
              {displayData.scope3Total > 0 && (
                <>
                  <tr className="bg-slate-50 font-bold text-slate-800">
                    <td className="p-3">III</td>
                    <td className="p-3">
                      Phạm vi 3 (Phát thải gián tiếp khác)
                    </td>
                    <td className="p-3 text-right text-purple-600 font-bold">
                      {displayData.scope3Total.toFixed(2)}
                    </td>
                    <td className="p-3 text-right text-purple-600 font-bold">
                      {total > 0
                        ? ((displayData.scope3Total / total) * 100).toFixed(1)
                        : 0}
                      %
                    </td>
                  </tr>

                  {/* Scope 3 Details - CHỈ HIỂN THỊ NẾU CÓ DỮ LIỆU */}
                  {outputData?.scope3Details?.indirectEmissions?.map(
                    (item, idx) => (
                      <tr key={`scope3-${idx}`} className="hover:bg-slate-50">
                        <td className="p-3 pl-8 text-slate-500">{idx + 1}</td>
                        <td className="p-3 pl-10">- {item.sourceName}</td>
                        <td className="p-3 text-right">
                          {(item.emissionCo2e ?? 0).toFixed(2)}
                        </td>
                        <td className="p-3 text-right text-slate-400">
                          {(item.percentage ?? 0).toFixed(1)}%
                        </td>
                      </tr>
                    ),
                  )}
                </>
              )}

              {/* Total */}
              <tr className="bg-emerald-50 font-bold text-lg text-emerald-800 border-t-2 border-emerald-200">
                <td className="p-4"></td>
                <td className="p-4 uppercase">Tổng phát thải</td>
                <td className="p-4 text-right text-2xl">
                  {(displayData.total ?? 0).toFixed(2)}
                </td>
                <td className="p-4 text-right">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Visual Progress Bar */}
        <div className="mt-8">
          <p className="text-sm font-bold text-slate-700 mb-3">
            Phân bố phát thải theo Scope
          </p>
          <div className="h-6 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
            <div
              style={{
                width: `${total > 0 ? ((displayData.scope1Total ?? 0) / total) * 100 : 0}%`,
              }}
              className="bg-gradient-to-r from-orange-400 to-orange-600 h-full flex items-center justify-center text-xs font-bold text-white"
            >
              {total > 0 &&
                ((displayData.scope1Total ?? 0) / total) * 100 > 10 &&
                'Scope 1'}
            </div>
            <div
              style={{
                width: `${total > 0 ? ((displayData.scope2Total ?? 0) / total) * 100 : 0}%`,
              }}
              className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-full flex items-center justify-center text-xs font-bold text-white"
            >
              {total > 0 &&
                ((displayData.scope2Total ?? 0) / total) * 100 > 10 &&
                'Scope 2'}
            </div>
            <div
              style={{
                width: `${total > 0 ? ((displayData.scope3Total ?? 0) / total) * 100 : 0}%`,
              }}
              className="bg-gradient-to-r from-purple-400 to-purple-600 h-full flex items-center justify-center text-xs font-bold text-white"
            >
              {total > 0 &&
                ((displayData.scope3Total ?? 0) / total) * 100 > 10 &&
                'Scope 3'}
            </div>
          </div>
          <div className="flex justify-center gap-8 mt-4 text-xs font-medium text-slate-600">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-r from-orange-400 to-orange-600"></div>
              <span>
                Scope 1:{' '}
                {total > 0
                  ? (((displayData.scope1Total ?? 0) / total) * 100).toFixed(1)
                  : 0}
                %
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-r from-emerald-400 to-emerald-600"></div>
              <span>
                Scope 2:{' '}
                {total > 0
                  ? (((displayData.scope2Total ?? 0) / total) * 100).toFixed(1)
                  : 0}
                %
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-r from-purple-400 to-purple-600"></div>
              <span>
                Scope 3:{' '}
                {total > 0
                  ? (((displayData.scope3Total ?? 0) / total) * 100).toFixed(1)
                  : 0}
                %
              </span>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default OutputTab;
