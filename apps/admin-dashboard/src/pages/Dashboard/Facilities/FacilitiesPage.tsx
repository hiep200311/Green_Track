import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  MapPin,
  MoreHorizontal,
  Factory,
  Building2,
  Warehouse,
  AlertCircle,
  CheckCircle2,
  Edit,
  FilePlus,
  FileBarChart,
  Trash2,
} from 'lucide-react';
import { api } from '../../../services/api';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '../../../contexts/AuthContext';

// Interface cho Facility từ API
interface Facility {
  id: string;
  name: string;
  capacity: string;
  address: string;
  businessLicense: string;
  companyId: string;
  totalCo2e?: number;
  ghgReports?: Array<{
    id: string;
    reportYear: number;
    periodStart: string;
    periodEnd: string;
  }>;
  legalRepresentatives?: Array<{
    fullName: string;
  }>;
}

// Dropdown Actions Component
const FacilityActions: React.FC<{
  facility: Facility;
  onDelete: (id: string) => void;
}> = ({ facility, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const handleUpdateReport = () => {
    // Chuyển đến trang chỉnh sửa báo cáo gần nhất
    const latestReport = facility.ghgReports?.[0];
    if (latestReport) {
      navigate(`/facilities/edit/${facility.id}/report/${latestReport.id}`);
    } else {
      alert('Chưa có báo cáo nào cho cơ sở này');
    }
    setIsExpanded(false);
  };

  const handleViewResults = () => {
    // Navigate to view the latest report's output
    const latestReport = facility.ghgReports?.[0];
    if (latestReport) {
      navigate(`/facilities/view/${latestReport.id}`);
    } else {
      alert('Chưa có báo cáo nào cho cơ sở này');
    }
    setIsExpanded(false);
  };

  const handleAddNewReport = () => {
    // Chuyển đến trang thêm báo cáo mới (nhập lại hết)
    navigate(`/facilities/new?facilityId=${facility.id}`);
    setIsExpanded(false);
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa cơ sở "${facility.name}"? Tất cả dữ liệu liên quan sẽ bị xóa vĩnh viễn.`,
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
          onClick={handleUpdateReport}
          disabled={!facility.ghgReports || facility.ghgReports.length === 0}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          title={
            !facility.ghgReports || facility.ghgReports.length === 0
              ? 'Chưa có báo cáo'
              : 'Cập nhật báo cáo hiện tại'
          }
        >
          <Edit className="h-3.5 w-3.5" />
          Cập nhật
        </button>
        <button
          onClick={handleViewResults}
          disabled={!facility.ghgReports || facility.ghgReports.length === 0}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          title={
            !facility.ghgReports || facility.ghgReports.length === 0
              ? 'Chưa có báo cáo'
              : 'Xem kết quả kiểm kê'
          }
        >
          <FileBarChart className="h-3.5 w-3.5" />
          Xem kết quả
        </button>
        <button
          onClick={handleAddNewReport}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <FilePlus className="h-3.5 w-3.5" />
          Thêm mới
        </button>
        <button
          onClick={handleDelete}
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

// --- HELPER COMPONENTS ---

const FacilityIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'Factory':
      return (
        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
          <Factory className="h-5 w-5" />
        </div>
      );
    case 'Warehouse':
      return (
        <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
          <Warehouse className="h-5 w-5" />
        </div>
      );
    default:
      return (
        <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
          <Building2 className="h-5 w-5" />
        </div>
      );
  }
};

const FacilitiesPage = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Extract unique years from all facilities' reports
  const availableYears = Array.from(
    new Set(
      facilities
        .flatMap((f) => f.ghgReports?.map((r) => r.reportYear) || [])
        .sort((a, b) => b - a)
    )
  );

  // Fetch facilities từ API - CHỈ LẤY CƠ SỞ CỦA CÔNG TY HIỆN TẠI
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
      // QUAN TRỌNG: Truyền companyId để filter đúng dữ liệu
      const response = await api.get('/facilities', {
        params: { companyId: user.companyId }
      });
      console.log('🔍 API Response (filtered by companyId):', response.data);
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
      alert(
        '❌ Lỗi khi xóa cơ sở: ' + (err.response?.data?.message || err.message),
      );
    }
  };

  // Filter data by search term and year
  const filteredData = facilities.filter((item) => {
    // Filter by search term
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.address.toLowerCase().includes(searchTerm.toLowerCase());

    // Filter by year
    const matchesYear =
      selectedYear === 'all' ||
      item.ghgReports?.some((r) => r.reportYear.toString() === selectedYear);

    return matchesSearch && matchesYear;
  });

  return (
    <main className="flex-1 space-y-4 p-3 sm:p-4 md:p-6 lg:p-8">
      {/* --- HEADER --- */}
      <PageHeader
        title="Danh sách Cơ sở"
        description="Quản lý thông tin các cơ sở và địa điểm hoạt động."
        icon={Building2}
        iconClassName="bg-blue-600 shadow-blue-600/20"
      >
        {/* <Button variant="outline" className="hidden sm:flex bg-white shadow-sm gap-2">
          <Filter className="h-4 w-4 text-slate-500" />
          <span className="hidden md:inline">Bộ lọc</span>
        </Button>
        <Button
          variant="outline"
          className="hidden md:flex bg-white shadow-sm gap-2 text-green-700 border-green-200 hover:bg-green-50"
        >
          <Download className="h-4 w-4" />
          <span>Xuất Excel</span>
        </Button> */}
      </PageHeader>

      {/* --- STATS SUMMARY --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Tổng số cơ sở</p>
            <p className="text-2xl font-bold text-slate-900">
              {facilities.length.toString().padStart(2, '0')}{' '}
              <span className="text-sm font-normal text-slate-400">
                địa điểm
              </span>
            </p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-full">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Báo cáo đang hoạt động
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {facilities.reduce(
                (sum, f) => sum + (f.ghgReports?.length || 0),
                0,
              )}{' '}
              <span className="text-sm font-normal text-slate-400">
                báo cáo
              </span>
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
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Year Filter */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 outline-none flex-1 sm:flex-none"
          >
            <option value="all">Tất cả năm</option>
            {availableYears.map((year) => (
              <option key={year} value={year.toString()}>
                Năm {year}
              </option>
            ))}
          </select>
          
          <button className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 flex-1 sm:flex-none">
            <Filter className="h-4 w-4" /> 
            <span className="hidden sm:inline">Lọc</span>
          </button>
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
            <p className="font-semibold text-red-900">Lỗi tải dữ liệu</p>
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

      {/* --- TABLE/CARD LIST --- */}
      {!loading && !error && (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {filteredData.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
                <Factory className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                <p className="font-medium text-slate-900">Không tìm thấy cơ sở nào</p>
                <p className="text-sm mt-1 text-slate-500">
                  Thử tìm kiếm với từ khóa khác hoặc thêm cơ sở mới
                </p>
              </div>
            ) : (
              filteredData.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3"
                >
                  {/* Header */}
                  <div className="flex items-start gap-3">
                    <FacilityIcon type="Factory" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        ID: {item.id}
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{item.address}</span>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Tổng phát thải</div>
                      <div className="text-sm font-bold text-green-700">
                        {item.totalCo2e !== undefined && item.totalCo2e > 0
                          ? `${item.totalCo2e.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} tCO₂e`
                          : 'Chưa có'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Báo cáo</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {item.ghgReports && item.ghgReports.length > 0
                          ? `${item.ghgReports.length} báo cáo`
                          : 'Chưa có'}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100">
                    <FacilityActions
                      facility={item}
                      onDelete={handleDeleteFacility}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Cơ sở
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Địa điểm
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Tổng phát thải
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Báo cáo
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        <Factory className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                        <p className="font-medium">Không tìm thấy cơ sở nào</p>
                        <p className="text-sm mt-1">
                          Thử tìm kiếm với từ khóa khác hoặc thêm cơ sở mới
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50 transition-colors group"
                      >
                        {/* Name Column */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <FacilityIcon type="Factory" />
                            <div>
                              <div className="font-semibold text-slate-900">
                                {item.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                ID: {item.id} • Quản lý:{' '}
                                {item.legalRepresentatives?.[0]?.fullName ||
                                  'Chưa có'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Location Column */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            <span className="max-w-xs truncate">
                              {item.address}
                            </span>
                          </div>
                        </td>

                        {/* Total CO2e Column */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-green-700">
                            {item.totalCo2e !== undefined && item.totalCo2e > 0
                              ? `${item.totalCo2e.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} tCO₂e`
                              : 'Chưa có dữ liệu'}
                          </div>
                          <div className="text-xs text-slate-500">
                            Tổng phát thải
                          </div>
                        </td>

                        {/* Reports Column */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.ghgReports && item.ghgReports.length > 0 ? (
                            <div>
                              <div className="text-sm font-semibold text-slate-900">
                                {item.ghgReports.length} báo cáo
                              </div>
                              <div className="text-xs text-slate-500">
                                Năm gần nhất: {item.ghgReports[0].reportYear}
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-slate-400 italic">
                              Chưa có báo cáo
                            </div>
                          )}
                        </td>

                        {/* Actions Column */}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <FacilityActions
                            facility={item}
                            onDelete={handleDeleteFacility}
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="text-sm text-slate-500">
                Hiển thị {filteredData.length > 0 ? 1 : 0}-{filteredData.length}{' '}
                trên tổng số {facilities.length}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white disabled:opacity-50"
                  disabled
                >
                  Trước
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white disabled:opacity-50"
                  disabled
                >
                  Sau
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
};

export default FacilitiesPage;