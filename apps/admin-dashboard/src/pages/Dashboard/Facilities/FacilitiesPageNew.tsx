import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MoreHorizontal,
  Building2,
  AlertCircle,
  CheckCircle2,
  Edit,
  FilePlus,
  FileBarChart,
  Trash2,
  ChevronDown,
} from 'lucide-react';
import { api } from '../../../services/api';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '../../../contexts/AuthContext';

// Interface cho Facility từ API
interface GhgReport {
  id: string;
  reportYear: number;
  periodStart: string;
  periodEnd: string;
  totalCo2e?: number;
}

interface Facility {
  id: string;
  name: string;
  capacity: string;
  address: string;
  businessLicense: string;
  companyId: string;
  totalCo2e?: number;
  ghgReports?: GhgReport[];
  legalRepresentatives?: Array<{
    fullName: string;
  }>;
}

// --- REPORT ROW ACTIONS (mức báo cáo) ---
const ReportRowActions: React.FC<{
  report: GhgReport;
  facility: Facility;
  onDelete: (reportId: string) => void;
}> = ({ report, facility, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const handleEditReport = () => {
    navigate(`/facilities/edit/${facility.id}/report/${report.id}`);
    setIsExpanded(false);
  };

  const handleViewResults = () => {
    navigate(`/facilities/view/${report.id}`);
    setIsExpanded(false);
  };

  const handleDeleteReport = async () => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa báo cáo năm ${report.reportYear}? Dữ liệu sẽ bị xóa vĩnh viễn.`
      )
    ) {
      onDelete(report.id);
    }
    setIsExpanded(false);
  };

  return (
    <div className="flex items-center gap-2 justify-end">
      {/* Expanded Buttons */}
      <div
        className={`flex items-center gap-2 transition-all duration-300 overflow-hidden ${
          isExpanded ? 'opacity-100 max-w-md' : 'opacity-0 max-w-0'
        }`}
      >
        <button
          onClick={handleEditReport}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Edit className="h-3.5 w-3.5" />
          Cập nhật
        </button>
        <button
          onClick={handleViewResults}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <FileBarChart className="h-3.5 w-3.5" />
          Xem kết quả
        </button>
        <button
          onClick={handleDeleteReport}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa
        </button>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition-all"
        title={isExpanded ? 'Thu gọn' : 'Mở rộng'}
      >
        {isExpanded ? (
          <span className="text-xs font-semibold">Thu gọn</span>
        ) : (
          <MoreHorizontal className="h-5 w-5" />
        )}
      </button>
    </div>
  );
};

// --- FACILITY ROW ACTIONS (mức cơ sở) ---
const FacilityRowActions: React.FC<{
  facility: Facility;
  onDelete: (id: string) => void;
}> = ({ facility, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const handleEditFacility = () => {
    navigate(`/facilities/edit-info/${facility.id}`);
    setIsExpanded(false);
  };

  const handleAddNewReport = () => {
    navigate(`/facilities/new?facilityId=${facility.id}`);
    setIsExpanded(false);
  };

  const handleDeleteFacility = async () => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa cơ sở "${facility.name}" và TẤT CẢ báo cáo liên quan? Dữ liệu sẽ bị xóa vĩnh viễn.`
      )
    ) {
      onDelete(facility.id);
    }
    setIsExpanded(false);
  };

  return (
    <div className="flex items-center gap-2 justify-end">
      {/* Expanded Buttons */}
      <div
        className={`flex items-center gap-2 transition-all duration-300 overflow-hidden ${
          isExpanded ? 'opacity-100 max-w-md' : 'opacity-0 max-w-0'
        }`}
      >
        <button
          onClick={handleEditFacility}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Edit className="h-3.5 w-3.5" />
          Cập nhật
        </button>
        <button
          onClick={handleAddNewReport}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <FilePlus className="h-3.5 w-3.5" />
          Thêm mới
        </button>
        <button
          onClick={handleDeleteFacility}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa
        </button>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition-all"
        title={isExpanded ? 'Thu gọn' : 'Mở rộng'}
      >
        {isExpanded ? (
          <span className="text-xs font-semibold">Thu gọn</span>
        ) : (
          <MoreHorizontal className="h-5 w-5" />
        )}
      </button>
    </div>
  );
};

// --- MAIN COMPONENT ---
const FacilitiesPage = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedFacilities, setExpandedFacilities] = useState<Set<string>>(new Set());  const [emissionsCache, setEmissionsCache] = useState<{ [reportId: string]: number }>({});
  // Fetch emissions data for a specific report
  const fetchReportEmissions = async (reportId: string) => {
    // Check cache first
    if (emissionsCache[reportId] !== undefined) {
      return emissionsCache[reportId];
    }

    try {
      const response = await api.get(`/ghg-reports/${reportId}/output`);
      if (response.data && response.data.total !== undefined) {
        const total = response.data.total;
        setEmissionsCache(prev => ({ ...prev, [reportId]: total }));
        return total;
      }
    } catch (err) {
      console.error(`Error fetching emissions for report ${reportId}:`, err);
    }
    return null;
  };

  // Fetch all reports' emissions when facilities are loaded
  useEffect(() => {
    const fetchAllEmissions = async () => {
      for (const facility of facilities) {
        for (const report of facility.ghgReports || []) {
          await fetchReportEmissions(report.id);
        }
      }
    };

    if (facilities.length > 0) {
      fetchAllEmissions();
    }
  }, [facilities]);

  // Fetch facilities when component mounts
  useEffect(() => {
    if (user?.companyId) {
      fetchFacilities();
    }
  }, [user?.companyId]);

  const fetchFacilities = async () => {
    if (!user?.companyId) {
      setError('Không tìm thấy thông tin công ty');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await api.get('/facilities', {
        params: { companyId: user.companyId }
      });
      setFacilities(response.data);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching facilities:', err);
      setError('Không thể tải dữ liệu cơ sở');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFacility = async (facilityId: string) => {
    try {
      await api.delete(`/facilities/${facilityId}`);
      setFacilities(facilities.filter((f) => f.id !== facilityId));
      alert('✅ Đã xóa cơ sở thành công!');
    } catch (err: any) {
      console.error('Error deleting facility:', err);
      alert('❌ Lỗi khi xóa cơ sở: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    try {
      await api.delete(`/ghg-reports/${reportId}`);
      // Update local state
      setFacilities(
        facilities.map((f) => ({
          ...f,
          ghgReports: f.ghgReports?.filter((r) => r.id !== reportId),
        }))
      );
      alert('✅ Đã xóa báo cáo thành công!');
    } catch (err: any) {
      console.error('Error deleting report:', err);
      alert('❌ Lỗi khi xóa báo cáo: ' + (err.response?.data?.message || err.message));
    }
  };

  // Filter by search term
  const filteredFacilities = facilities.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleFacility = (facilityId: string) => {
    const newExpanded = new Set(expandedFacilities);
    if (newExpanded.has(facilityId)) {
      newExpanded.delete(facilityId);
    } else {
      newExpanded.add(facilityId);
    }
    setExpandedFacilities(newExpanded);
  };

  return (
    <main className="flex-1 space-y-4 p-3 sm:p-4 md:p-6 lg:p-8">
      {/* --- HEADER --- */}
      <PageHeader
        title="Danh sách Cơ sở"
        description="Quản lý thông tin các cơ sở và địa điểm hoạt động."
        icon={Building2}
        iconClassName="bg-blue-600 shadow-blue-600/20"
      />

      {/* --- STATS SUMMARY --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-600 font-medium uppercase tracking-wide">Tổng cơ sở</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{filteredFacilities.length}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-full">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-600 font-medium uppercase tracking-wide">Báo cáo năm nay</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {filteredFacilities.reduce((sum, f) => sum + (f.ghgReports?.length || 0), 0)}
            </p>
          </div>
        </div>
      </div>

      {/* --- TOOLBAR --- */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative w-full sm:flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm cơ sở..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* --- LOADING STATE --- */}
      {loading && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Đang tải dữ liệu...</p>
        </div>
      )}

      {/* --- ERROR STATE --- */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-4">
          <AlertCircle className="h-6 w-6 text-red-600" />
          <div>
            <p className="font-semibold text-red-800">Lỗi</p>
            <p className="text-sm text-red-700">{error}</p>
          </div>
          <button
            onClick={fetchFacilities}
            className="ml-auto px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* --- FACILITIES LIST --- */}
      {!loading && !error && (
        <div className="space-y-3">
          {filteredFacilities.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
              <Building2 className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">Không tìm thấy cơ sở nào</p>
            </div>
          ) : (
            filteredFacilities.map((facility) => (
              <div key={facility.id} className="space-y-2">
                {/* --- FACILITY ROW --- */}
                <div className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50"
                    onClick={() => toggleFacility(facility.id)}>
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <button className="flex-shrink-0">
                        <ChevronDown
                          className={`h-5 w-5 text-slate-400 transition-transform ${
                            expandedFacilities.has(facility.id) ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg flex-shrink-0">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-slate-800 truncate">{facility.name}</h3>
                        <p className="text-xs text-slate-500 truncate">{facility.address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0 ml-2">
                      <div className="text-right">
                        <p className="text-xs text-slate-600">Báo cáo</p>
                        <p className="font-semibold text-slate-800">{facility.ghgReports?.length || 0}</p>
                      </div>
                      <FacilityRowActions
                        facility={facility}
                        onDelete={handleDeleteFacility}
                      />
                    </div>
                  </div>

                  {/* --- YEARS/REPORTS EXPANSION --- */}
                  {expandedFacilities.has(facility.id) && facility.ghgReports && facility.ghgReports.length > 0 && (
                    <div className="border-t border-slate-100 bg-slate-50/50">
                      <div className="divide-y divide-slate-100">
                        {facility.ghgReports
                          .sort((a, b) => b.reportYear - a.reportYear)
                          .map((report) => (
                            <div key={report.id} className="p-4 hover:bg-slate-100 transition-colors">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <div className="p-1.5 bg-emerald-100 text-emerald-600 rounded flex-shrink-0">
                                    <FileBarChart className="h-4 w-4" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-medium text-slate-800">Năm {report.reportYear}</p>
                                    <p className="text-xs text-slate-500">
                                      {new Date(report.periodStart).toLocaleDateString('vi-VN')} → {' '}
                                      {new Date(report.periodEnd).toLocaleDateString('vi-VN')}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4 flex-shrink-0 ml-2">
                                  <div className="text-right">
                                    <p className="text-xs text-slate-600">Tổng phát thải</p>
                                    <p className="font-semibold text-emerald-600">
                                      {emissionsCache[report.id] !== undefined
                                        ? `${emissionsCache[report.id].toFixed(2)} tCO₂e`
                                        : report.totalCo2e !== null && report.totalCo2e !== undefined
                                        ? `${report.totalCo2e.toFixed(2)} tCO₂e`
                                        : 'Đang tải...'}
                                    </p>
                                  </div>
                                  <ReportRowActions
                                    report={report}
                                    facility={facility}
                                    onDelete={handleDeleteReport}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  );
};

export default FacilitiesPage;
