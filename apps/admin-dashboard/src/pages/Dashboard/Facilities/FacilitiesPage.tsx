import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Filter,
  MapPin,
  MoreHorizontal,
  Factory,
  Building2,
  Warehouse,
  AlertCircle,
  CheckCircle2,
  Download,
  Edit,
  FilePlus,
  Trash2,
} from 'lucide-react';
import { api } from '../../../services/api';
import { mockFacilities } from '../../../services/mockData';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
// import { PageHeader } from '@/components/layout/PageHeader';
import { useNotifications } from '@/contexts/NotificationContext';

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
  const navigate = useNavigate();

  const handleUpdateReport = () => {
    const latestReport = facility.ghgReports?.[0];
    if (latestReport) {
      navigate(`/facilities/edit/${facility.id}/report/${latestReport.id}`);
    } else {
      alert('Chưa có báo cáo nào cho cơ sở này');
    }
  };

  const handleAddNewReport = () => {
    navigate(`/facilities/new?facilityId=${facility.id}`);
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa cơ sở "${facility.name}"? Tất cả dữ liệu liên quan sẽ bị xóa vĩnh viễn.`,
      )
    ) {
      onDelete(facility.id);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="h-8 w-8 flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors outline-none focus:ring-2 focus:ring-slate-200">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56 p-1 bg-white border border-slate-200 shadow-xl rounded-xl z-50"
      >
        <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Hành động
        </DropdownMenuLabel>

        <DropdownMenuItem
          onClick={() => navigate(`/facilities/${facility.id}`)}
          className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg cursor-pointer transition-colors outline-none"
        >
          <Building2 className="h-4 w-4 text-slate-400" />
          <span>Xem chi tiết</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={handleUpdateReport}
          className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg cursor-pointer transition-colors outline-none"
        >
          <Edit className="h-4 w-4 text-blue-500" />
          <span>Cập nhật báo cáo</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={handleAddNewReport}
          className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg cursor-pointer transition-colors outline-none"
        >
          <FilePlus className="h-4 w-4 text-green-600" />
          <span>Thêm báo cáo mới</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1 border-t border-slate-100" />

        <DropdownMenuItem
          onClick={handleDelete}
          className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg cursor-pointer transition-colors outline-none"
        >
          <Trash2 className="h-4 w-4" />
          <span>Xóa cơ sở</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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

// =================================================================
// === MAIN PAGE COMPONENT
// =================================================================

const FacilitiesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addNotification } = useNotifications();

  // Fetch facilities từ API
  useEffect(() => {
    fetchFacilities();
  }, []);

  const fetchFacilities = async () => {
    try {
      setLoading(true);

      const response = await api.get('/facilities');
      console.log('🔍 API Response:', response.data);
      console.log(
        '🔍 First facility ghgReports:',
        response.data[0]?.ghgReports,
      );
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

      addNotification({
        title: 'Xóa thành công',
        message: 'Cơ sở đã được xóa khỏi hệ thống.',
        type: 'success',
      });
    } catch (err: any) {
      console.error('Error deleting facility:', err);
      addNotification({
        title: 'Xóa thất bại',
        message:
          'Lỗi khi xóa cơ sở: ' + (err.response?.data?.message || err.message),
        type: 'error',
      });
    }
  };

  // Filter data
  const filteredData = facilities.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.address.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="p-6 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50 font-sans text-slate-900">
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link to="/dashboard" className="hover:text-green-600">
              Dashboard
            </Link>{' '}
            / <span>Quản lý cơ sở</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Danh sách Cơ sở & Địa điểm
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2 bg-white">
            <Download className="h-4 w-4" /> Xuất Excel
          </Button>
          <Link to="/facilities/new">
            <Button variant="default" size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> Thêm cơ sở mới
            </Button>
          </Link>
        </div>
      </div>

      {/* --- STATS SUMMARY --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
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
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, mã hoặc địa chỉ..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-100">
            <Filter className="h-4 w-4" /> Lọc: Tất cả
          </div>
          <select className="px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-100 outline-none">
            <option>Sắp xếp: Mới nhất</option>
            <option>Phát thải: Cao - Thấp</option>
            <option>Tên: A - Z</option>
          </select>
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

      {/* --- TABLE LIST --- */}
      {!loading && !error && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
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
      )}
    </div>
  );
};

export default FacilitiesPage;
