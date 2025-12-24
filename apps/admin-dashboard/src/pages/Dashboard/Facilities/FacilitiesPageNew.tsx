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
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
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
    toast.custom(
      (t) => (
        <div className="bg-white p-6 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 flex flex-col gap-4 max-w-md animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-4 text-rose-600">
            <div className="p-3 bg-rose-50 rounded-2xl">
              <AlertCircle size={24} />
            </div>
            <div>
              <h4 className="font-black uppercase tracking-tight text-slate-900">
                Xác nhận xóa
              </h4>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Hành động này không thể hoàn tác.
              </p>
            </div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs text-slate-600 leading-relaxed font-bold">
              Bạn có chắc muốn xóa báo cáo năm{' '}
              <span className="text-rose-600 font-black">
                {report.reportYear}
              </span>{' '}
              của{' '}
              <span className="text-slate-900 font-black">{facility.name}</span>
              ?
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => toast.dismiss(t)}
              className="flex-1 py-3 px-4 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
            >
              Hủy bỏ
            </button>
            <button
              onClick={() => {
                onDelete(report.id);
                toast.dismiss(t);
              }}
              className="flex-1 py-3 px-4 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-200 hover:bg-rose-700 transition-all"
            >
              Xác nhận xóa
            </button>
          </div>
        </div>
      ),
      { duration: Infinity },
    );
    setIsExpanded(false);
  };

  return (
    <div className="flex items-center gap-2 justify-end">
      <div
        className={`flex items-center gap-2 transition-all duration-300 ${
          isExpanded
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 translate-x-4 pointer-events-none'
        }`}
      >
        <button
          onClick={handleEditReport}
          className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm"
        >
          <Edit className="h-3 w-3" />
          Sửa
        </button>
        <button
          onClick={handleViewResults}
          className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm"
        >
          <FileBarChart className="h-3 w-3" />
          Kết quả
        </button>
        <button
          onClick={handleDeleteReport}
          className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm"
        >
          <Trash2 className="h-3 w-3" />
          Xóa
        </button>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        className={`p-2 rounded-xl transition-all ${
          isExpanded
            ? 'bg-slate-800 text-white'
            : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
        }`}
      >
        <MoreHorizontal className="h-5 w-5" />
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
    toast.custom(
      (t) => (
        <div className="bg-white p-6 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 flex flex-col gap-4 max-w-md">
          <div className="flex items-center gap-4 text-rose-600">
            <div className="p-3 bg-rose-50 rounded-2xl">
              <Trash2 size={24} />
            </div>
            <div>
              <h4 className="font-black uppercase tracking-tight text-slate-900">
                Xóa cơ sở
              </h4>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Toàn bộ lịch sử báo cáo sẽ bị gỡ bỏ.
              </p>
            </div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs text-slate-600 leading-relaxed font-bold">
              Cơ sở:{' '}
              <span className="text-slate-900 font-black uppercase underline decoration-rose-200">
                {facility.name}
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => toast.dismiss(t)}
              className="flex-1 py-3 px-4 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
            >
              Giữ lại
            </button>
            <button
              onClick={() => {
                onDelete(facility.id);
                toast.dismiss(t);
              }}
              className="flex-1 py-3 px-4 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-200 hover:bg-rose-700 transition-all"
            >
              Đồng ý xóa
            </button>
          </div>
        </div>
      ),
      { duration: Infinity },
    );
    setIsExpanded(false);
  };

  return (
    <div className="flex items-center gap-2 justify-end">
      <div
        className={`flex items-center gap-2 transition-all duration-300 ${
          isExpanded
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 translate-x-4 pointer-events-none'
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleEditFacility();
          }}
          className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm"
        >
          <Edit className="h-3 w-3" />
          Sửa
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleAddNewReport();
          }}
          className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm border border-emerald-100"
        >
          <FilePlus className="h-3 w-3" />
          Thêm báo cáo
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteFacility();
          }}
          className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm"
        >
          <Trash2 className="h-3 w-3" />
          Xóa
        </button>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        className={`p-2 rounded-xl transition-all ${
          isExpanded
            ? 'bg-slate-800 text-white'
            : 'bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600 border border-slate-100 shadow-sm'
        }`}
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>
    </div>
  );
};

// --- MAIN COMPONENT ---
const FacilitiesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedFacilities, setExpandedFacilities] = useState<Set<string>>(
    new Set(),
  );
  const [emissionsCache, setEmissionsCache] = useState<{
    [reportId: string]: number;
  }>({});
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
        setEmissionsCache((prev) => ({ ...prev, [reportId]: total }));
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
        params: { companyId: user.companyId },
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

      toast.success('Hành động hoàn tất', {
        description: 'Cơ sở đã được gỡ khỏi hệ thống thành công.',
        icon: (
          <div className="w-11 h-11 bg-emerald-50 rounded-[1.25rem] flex items-center justify-center border border-emerald-100/30 shadow-sm shrink-0">
            <CheckCircle2
              className="text-emerald-600"
              size={22}
              strokeWidth={2.5}
            />
          </div>
        ),
      });
    } catch (err: any) {
      console.error('Error deleting facility:', err);
      toast.error('Phát hiện lỗi', {
        description: err.response?.data?.message || err.message,
        icon: (
          <div className="w-11 h-11 bg-rose-50 rounded-[1.25rem] flex items-center justify-center border border-rose-100/30 shadow-sm shrink-0">
            <AlertCircle size={20} className="text-rose-500" />
          </div>
        ),
      });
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
        })),
      );

      toast.success('Dữ liệu đã được xóa', {
        description: (
          <div className="flex flex-col gap-1 mt-1 font-sans">
            <p className="text-[11px] font-semibold text-emerald-700">
              Báo cáo khí nhà kính đã được hủy bỏ vĩnh viễn.
            </p>
            <div className="text-[9px] text-slate-400 font-bold uppercase mt-1">
              Hệ thống đã cập nhật số liệu mới
            </div>
          </div>
        ),
        className: 'rounded-3xl border-0 shadow-2xl p-6 bg-white',
      });
    } catch (err: any) {
      console.error('Error deleting report:', err);
      toast.error('Lỗi khi xóa báo cáo', {
        description: err.response?.data?.message || err.message,
        className: 'rounded-3xl border-0 shadow-2xl p-6 bg-white',
      });
    }
  };

  // Filter by search term
  const filteredFacilities = facilities.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.address.toLowerCase().includes(searchTerm.toLowerCase()),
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
    <main className="flex-1 space-y-6 p-4 md:p-8 bg-[#F8F9FB] min-h-screen animate-in fade-in duration-500">
      {/* --- HEADER --- */}
      <PageHeader
        title="Quản lý Cơ sở"
        description="Theo dõi và quản lý mạng lưới vận hành của bạn"
        icon={Building2}
        iconClassName="bg-indigo-900 shadow-indigo-900/20"
      >
        <button
          onClick={() => navigate('/facilities/new')}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl text-sm font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <Building2 size={18} />
          Thêm cơ sở
        </button>
      </PageHeader>

      {/* --- STATS SUMMARY --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="group relative overflow-hidden p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl transition-all hover:shadow-xl">
          <div className="flex items-center gap-6 relative z-10">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:rotate-12 transition-transform shadow-sm">
              <Building2 size={24} />
            </div>
            <div>
              <span className="text-4xl font-black text-slate-900 tracking-tighter">
                {filteredFacilities.length}
              </span>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">
                Tổng số cơ sở
              </p>
            </div>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500">
            <Building2 size={120} />
          </div>
        </Card>

        <Card className="group relative overflow-hidden p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl transition-all hover:shadow-xl">
          <div className="flex items-center gap-6 relative z-10">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform shadow-sm">
              <FileBarChart size={24} />
            </div>
            <div>
              <span className="text-4xl font-black text-emerald-600 tracking-tighter">
                {filteredFacilities.reduce(
                  (sum, f) => sum + (f.ghgReports?.length || 0),
                  0,
                )}
              </span>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">
                Báo cáo lưu trữ
              </p>
            </div>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500">
            <FileBarChart size={120} />
          </div>
        </Card>
      </div>

      {/* --- TOOLBAR --- */}
      <div className="flex flex-col sm:flex-row gap-4 items-center bg-white p-2 rounded-[2rem] border border-slate-100 shadow-sm pr-6">
        <div className="relative flex-1">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm cơ sở theo tên hoặc địa chỉ..."
            className="w-full pl-14 pr-6 py-4 bg-transparent focus:outline-none text-sm font-medium text-slate-600 placeholder:text-slate-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-[2rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-20 text-center">
            <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-6" />
            <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">
              Đang đồng bộ dữ liệu...
            </p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border-2 border-rose-100 rounded-[2rem] p-10 flex flex-col items-center gap-4 text-center">
            <AlertCircle className="h-12 w-12 text-rose-600" />
            <div>
              <h4 className="font-black text-rose-900 uppercase tracking-tight text-lg">
                Phát hiện sự cố
              </h4>
              <p className="text-sm text-rose-700/80 font-medium mt-1">
                {error}
              </p>
            </div>
            <button
              onClick={fetchFacilities}
              className="mt-2 px-6 py-2.5 bg-rose-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-rose-200 hover:bg-rose-700 transition-all"
            >
              Thử lại ngay
            </button>
          </div>
        ) : filteredFacilities.length === 0 ? (
          <div className="bg-white rounded-[2rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-20 text-center">
            <Building2 className="h-16 w-16 text-slate-100 mx-auto mb-6" />
            <h4 className="font-black text-slate-900 uppercase tracking-tight text-lg">
              Trống dữ liệu
            </h4>
            <p className="text-slate-400 font-medium text-sm mt-1">
              Không tìm thấy cơ sở nào khớp với tìm kiếm của bạn.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFacilities.map((facility) => (
              <div key={facility.id} className="group">
                {/* --- FACILITY CARD --- */}
                <Card
                  className={`overflow-hidden border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-500 rounded-[2rem] bg-white ${
                    expandedFacilities.has(facility.id)
                      ? 'shadow-xl ring-2 ring-indigo-500/10'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <div
                    className="flex items-center justify-between p-6 cursor-pointer hover:bg-slate-50/50 transition-colors"
                    onClick={() => toggleFacility(facility.id)}
                  >
                    <div className="flex items-center gap-5 flex-1 min-w-0">
                      <div
                        className={`p-1 rounded-full transition-transform duration-500 ${expandedFacilities.has(facility.id) ? 'rotate-180 bg-indigo-50' : ''}`}
                      >
                        <ChevronDown
                          className={`h-5 w-5 text-slate-400 ${expandedFacilities.has(facility.id) ? 'text-indigo-600' : ''}`}
                        />
                      </div>
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform">
                        <Building2 className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-800 text-lg tracking-tight group-hover:text-indigo-600 transition-colors uppercase">
                          {facility.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                          <p className="text-xs text-slate-400 font-medium truncate">
                            {facility.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 ml-4">
                      <div className="hidden md:flex flex-col items-end gap-1.5 mr-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                          Lưu trữ kỹ thuật số
                        </span>
                        <div className="px-3 py-1.5 bg-slate-50 border border-slate-100/80 rounded-2xl flex items-center gap-2 group-hover:bg-indigo-50 group-hover:border-indigo-100/50 transition-all duration-300">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.4)]" />
                          <span className="text-lg font-black text-slate-900 tabular-nums leading-none">
                            {facility.ghgReports?.length || 0}
                          </span>
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                            Báo cáo
                          </span>
                        </div>
                      </div>
                      <FacilityRowActions
                        facility={facility}
                        onDelete={handleDeleteFacility}
                      />
                    </div>
                  </div>

                  {/* --- REPORTS LIST --- */}
                  <div
                    className={`grid transition-all duration-500 ease-in-out ${
                      expandedFacilities.has(facility.id)
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="overflow-hidden bg-slate-50/30">
                      <div className="px-6 py-4 flex items-center justify-between border-t border-slate-100/50">
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">
                          Dữ liệu lịch sử
                        </span>
                        <div className="h-px bg-slate-100 flex-1 mx-6" />
                      </div>
                      <div className="px-6 pb-6 space-y-3">
                        {facility.ghgReports &&
                        facility.ghgReports.length > 0 ? (
                          facility.ghgReports
                            .sort((a, b) => b.reportYear - a.reportYear)
                            .map((report) => (
                              <div
                                key={report.id}
                                className="bg-white border border-slate-100 p-4 rounded-2xl hover:shadow-md transition-all flex items-center justify-between group/report"
                              >
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center group-hover/report:bg-emerald-600 group-hover/report:text-white transition-all shadow-sm">
                                    <FileBarChart className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-slate-800 tracking-tight">
                                      Niên độ {report.reportYear}
                                    </h4>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                      {new Date(
                                        report.periodStart,
                                      ).toLocaleDateString('vi-VN')}{' '}
                                      →{' '}
                                      {new Date(
                                        report.periodEnd,
                                      ).toLocaleDateString('vi-VN')}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-8">
                                  <div className="text-right hidden sm:block">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">
                                      Phát thải
                                    </span>
                                    <p className="font-black text-emerald-600 text-base">
                                      {emissionsCache[report.id] !== undefined
                                        ? `${emissionsCache[report.id].toLocaleString('vi-VN', { maximumFractionDigits: 2 })}`
                                        : report.totalCo2e !== null &&
                                            report.totalCo2e !== undefined
                                          ? `${report.totalCo2e.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}`
                                          : '0.00'}
                                      <span className="text-[10px] ml-1 font-bold uppercase text-slate-400">
                                        tCO₂e
                                      </span>
                                    </p>
                                  </div>
                                  <ReportRowActions
                                    report={report}
                                    facility={facility}
                                    onDelete={handleDeleteReport}
                                  />
                                </div>
                              </div>
                            ))
                        ) : (
                          <div className="py-8 text-center bg-white rounded-2xl border border-dashed border-slate-200">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                              Chưa có báo cáo nào được ghi nhận
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default FacilitiesPage;
