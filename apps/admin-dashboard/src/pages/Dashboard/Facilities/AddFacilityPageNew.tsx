import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Save, ArrowLeft, ChevronRight } from 'lucide-react';

// Types & Constants
import {
  FacilityFormData,
  TabType,
  EmissionResults,
} from './AddFacility/types';
import { ELECTRICITY_EF, WASTEWATER_EF } from './AddFacility/constants';

// Components
import TabNavigation from './AddFacility/TabNavigation';
import GeneralInfoTab, {
  GeneralInfoTabRef,
} from './AddFacility/GeneralInfoTab';
import Scope1Tab from './AddFacility/Scope1Tab';
import Scope2Tab from './AddFacility/Scope2Tab';
import Scope3Tab from './AddFacility/Scope3Tab';
import OverviewTab from './AddFacility/OverviewTab';
import OutputTab from './AddFacility/OutputTab';

// Services
import { saveCompleteFacility } from '../../../services/facility.service';
import { api } from '../../../services/api';

const AddFacilityPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const facilityId = searchParams.get('facilityId');

  const generalTabRef = useRef<GeneralInfoTabRef>(null);

  const [currentTab, setCurrentTab] = useState<TabType>('general');
  const [completedTabs, setCompletedTabs] = useState<Set<TabType>>(new Set());
  const [ghgReportId, setGhgReportId] = useState<string | undefined>(undefined);
  const [existingReportYears, setExistingReportYears] = useState<number[]>([]);
  const [isLoadingFacility, setIsLoadingFacility] = useState(false);

  // --- INITIAL STATE ---
  const [form, setForm] = useState<FacilityFormData>({
    // NEW: Facility & Report Selection
    selectedFacilityId: facilityId || undefined,
    reportYear: new Date().getFullYear(),
    reportPeriodStart: `${new Date().getFullYear()}-01-01`,
    reportPeriodEnd: `${new Date().getFullYear()}-12-31`,
    reportControlMethod: 'control',
    reportDescription: '',

    // FACILITY-LEVEL DATA (persists across years)
    // 1. Thông tin chung
    facilityName: '',
    capacity: '',
    address: '',
    businessLicense: '',
    repName: '',
    repDob: '',
    repNationality: 'Việt Nam',
    repTitle: '',
    repContactAddress: '',

    // 2. Danh mục thiết bị
    machineList: [],

    // 3. Quy trình sản xuất (multiple processes)
    productionProcesses: [],

    // 4. Công trình xử lý (nước thải/khí thải/chất thải rắn)
    wastewaterProcesses: [],

    // REPORT-LEVEL DATA (reset each year)
    // 5. Quy mô
    landArea: '',
    boundaryMethod: 'OPERATIONAL_CONTROL',
    projectLocation: '',
    reportBoundaryDescription: '',
    emissionSources: [], // Phạm vi nhận diện nguồn phát thải
    workerCount: '',
    designCapacity: '',
    initialCapital: '',
    // Thông tin thời gian làm việc
    workHoursPerShift: '',
    shiftsPerDay: '',
    workingDaysPerMonth: '',
    orgChartImage: null,
    orgChartImageUrl: undefined,
    productOutputs: [], // Sản phẩm/Sản lượng
    carbonSinks: [], // Bể hấp thụ KNK

    // 6. Địa lý
    boundaryEast: '',
    boundaryWest: '',
    boundarySouth: '',
    boundaryNorth: '',

    // 7. Hạ tầng
    infrastructureList: [
      { name: 'Nhà xưởng', area: '' },
      { name: 'Văn phòng', area: '' },
    ],

    // 8. Scope 1 Data
    fixedCombustion: [],
    mobileCombustion: [],
    fugitiveEmissions: [],
    wastewater: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      val1: '',
      val2: '',
    })),

    // 9. Scope 2 Data
    electricity: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      val1: '',
      val2: '',
      dataSource: 'Hóa đơn điện lực',
    })),

    // 10. Scope 3 Data
    scope3Emissions: [],
  });

  // --- FETCH FACILITY DATA WHEN facilityId IS PROVIDED ---
  useEffect(() => {
    const loadFacilityData = async () => {
      if (!facilityId) return;

      setIsLoadingFacility(true);
      try {
        const response = await api.get(`/facilities/${facilityId}`);
        const facilityData = response.data;

        // Get existing report years to prevent duplicates
        const reportYears =
          facilityData.ghgReports?.map((r: any) => r.reportYear) || [];
        setExistingReportYears(reportYears);

        // Pre-fill facility-level fields (editable, not read-only)
        setForm((prev) => ({
          ...prev,
          selectedFacilityId: facilityId,
          // 1. Thông tin chung
          facilityName: facilityData.name || '',
          capacity: facilityData.capacity || '',
          address: facilityData.address || '',
          businessLicense: facilityData.businessLicense || '',

          // 2. Đại diện pháp luật (lấy người đầu tiên)
          repName: facilityData.legalRepresentatives?.[0]?.fullName || '',
          repDob: facilityData.legalRepresentatives?.[0]?.dateOfBirth
            ? new Date(facilityData.legalRepresentatives[0].dateOfBirth)
                .toISOString()
                .split('T')[0]
            : '',
          repNationality:
            facilityData.legalRepresentatives?.[0]?.nationality || 'Việt Nam',
          repTitle: facilityData.legalRepresentatives?.[0]?.positionTitle || '',
          repContactAddress:
            facilityData.legalRepresentatives?.[0]?.contactAddress || '',

          // 3. Danh mục thiết bị
          machineList:
            facilityData.equipments?.map((eq: any) => ({
              equipmentName: eq.equipmentName,
              brand: eq.brand || '',
              capacity: eq.capacity || '',
              fuelType: eq.fuelType || '',
              quantity: eq.quantity?.toString() || '',
              notes: eq.notes || '',
            })) || [],

          // 4. Quy trình sản xuất (multiple processes)
          productionProcesses:
            facilityData.productionProcesses?.map((p: any) => ({
              id: p.id?.toString(),
              image: null,
              imageUrl: p.processImageUrl,
              description: p.description || '',
            })) || [],

          // 5. Công trình xử lý (multiple processes)
          wastewaterProcesses:
            facilityData.wastewaterTreatmentProcesses?.map((p: any) => ({
              id: p.id?.toString(),
              treatmentType: p.treatmentType || 'WASTEWATER',
              hasTreatment: p.hasTreatment || true,
              image: null,
              imageUrl: p.processImageUrl,
              description: p.description || '',
            })) || [],

          // Keep report-level fields empty for new report
        }));

        console.log('✅ Loaded facility data for new report:', facilityData);
        console.log('📅 Existing report years:', reportYears);
      } catch (error) {
        console.error('❌ Error loading facility:', error);
        alert('Lỗi khi tải thông tin cơ sở');
      } finally {
        setIsLoadingFacility(false);
      }
    };

    loadFacilityData();
  }, [facilityId]);

  // --- HANDLERS ---
  const handleChange = (field: keyof FacilityFormData, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleDeepChange = (
    list: keyof FacilityFormData,
    index: number,
    field: string,
    value: any,
  ) => {
    setForm((prev) => ({
      ...prev,
      [list]: (prev[list] as any[]).map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addRow = (list: keyof FacilityFormData, template: any) => {
    setForm((prev) => ({
      ...prev,
      [list]: [...(prev[list] as any[]), template],
    }));
  };

  const removeRow = (list: keyof FacilityFormData, index: number) => {
    setForm((prev) => ({
      ...prev,
      [list]: (prev[list] as any[]).filter((_, i) => i !== index),
    }));
  };

  // --- VALIDATION ---
  const validateTab = (tab: TabType): boolean => {
    switch (tab) {
      case 'general':
        // Validate year not duplicate
        if (facilityId && existingReportYears.includes(form.reportYear)) {
          alert(
            `❌ Năm báo cáo ${form.reportYear} đã tồn tại cho cơ sở này. Vui lòng chọn năm khác.`,
          );
          return false;
        }

        // Delegate validation to the child component (triggers highlights + scroll)
        if (generalTabRef.current) {
          return generalTabRef.current.validate();
        }
        // Fallback checks if ref not ready (unlikely)
        return !!(form.facilityName && form.address && form.capacity);

      case 'scope1':
        return (
          form.fixedCombustion.length > 0 ||
          form.mobileCombustion.length > 0 ||
          form.fugitiveEmissions.length > 0
        );
      case 'scope2':
        return form.electricity.some((item) => parseFloat(item.val1) > 0);
      case 'scope3':
        return true; // Scope 3 is optional
      case 'overview':
        return true; // Just a review page
      default:
        return true;
    }
  };

  // --- TAB NAVIGATION ---
  const handleTabChange = (tab: TabType) => {
    if (currentTab !== tab) {
      setCurrentTab(tab);
    }
  };

  const handleNext = () => {
    if (validateTab(currentTab)) {
      setCompletedTabs((prev) => new Set([...prev, currentTab]));

      const tabs: TabType[] = [
        'general',
        'scope1',
        'scope2',
        'scope3',
        'overview',
        'output',
      ];
      const currentIndex = tabs.indexOf(currentTab);
      if (currentIndex < tabs.length - 1) {
        setCurrentTab(tabs[currentIndex + 1]);
      }
    } else {
      // Alert removed here because the child component handles highlighting/scrolling,
      // OR we keep it as a general "Please fix errors" if preferred.
      // prompt said "highlight red and auto scroll", likely implies no alert needed if visual cues are strong.
      // but keeping a toast or alert is safe.
      // let's leave the alert for now or remove it?
      // "khi bấm tiếp theo thì phần nào chưa nhập sẽ hightline đỏ lên và tự động di chuyển tới phần đó để điền"
      // User didn't strictly say "remove alert", but usually visual scroll replaces generic alert.
    }
  };

  // --- CALCULATION ---
  const results: EmissionResults = useMemo(() => {
    const fixed =
      form.fixedCombustion.reduce(
        (acc, item) =>
          acc + (parseFloat(item.activityData) || 0) * (item.factor || 0),
        0,
      ) / 1000;

    const mobile =
      form.mobileCombustion.reduce(
        (acc, item) =>
          acc + (parseFloat(item.activityData) || 0) * (item.factor || 0),
        0,
      ) / 1000;

    const fugitive =
      form.fugitiveEmissions.reduce(
        (acc, item) =>
          acc + (parseFloat(item.topUpAmount) || 0) * (item.gwp || 0),
        0,
      ) / 1000;

    const wastewater =
      form.wastewater.reduce(
        (acc, item) =>
          acc +
          (parseFloat(item.val1) || 0) *
            (parseFloat(item.val2) || 0) *
            WASTEWATER_EF,
        0,
      ) / 1000;

    const electricity =
      form.electricity.reduce(
        (acc, item) => acc + (parseFloat(item.val1) || 0) * ELECTRICITY_EF,
        0,
      ) / 1000;

    // Scope 3 - user inputs directly in tCO2e
    const scope3 =
      form.scope3Emissions?.reduce(
        (acc, item) => acc + (parseFloat(item.emissionValue) || 0),
        0,
      ) || 0;

    const scope1Total = fixed + mobile + fugitive + wastewater;
    const scope2Total = electricity;
    const scope3Total = scope3;
    const total = scope1Total + scope2Total + scope3Total;

    return {
      fixed,
      mobile,
      fugitive,
      wastewater,
      scope1Total,
      scope2Total,
      scope3Total,
      total,
    };
  }, [form]);

  // --- RENDER CURRENT TAB ---
  const renderTab = () => {
    switch (currentTab) {
      case 'general':
        return (
          <GeneralInfoTab
            ref={generalTabRef}
            form={form}
            onChange={handleChange}
            onDeepChange={handleDeepChange}
            onAddRow={addRow}
            onRemoveRow={removeRow}
          />
        );
      case 'scope1':
        return (
          <Scope1Tab
            form={form}
            onDeepChange={handleDeepChange}
            onAddRow={addRow}
            onRemoveRow={removeRow}
            setForm={setForm}
          />
        );
      case 'scope2':
        return <Scope2Tab form={form} onDeepChange={handleDeepChange} />;
      case 'scope3':
        return (
          <Scope3Tab
            form={form}
            onDeepChange={handleDeepChange}
            onAddRow={addRow}
            onRemoveRow={removeRow}
            setForm={setForm}
          />
        );
      case 'overview':
        return <OverviewTab form={form} />;
      case 'output':
        return <OutputTab results={results} ghgReportId={ghgReportId} />;
      default:
        return null;
    }
  };

  const handleSave = async () => {
    // TODO: Get actual company ID from auth context
    const companyId = 1;

    console.log('Saving facility data:', form);
    console.log('Emission results:', results);

    const result = await saveCompleteFacility(form, companyId);

    if (result.success) {
      // Store ghgReportId from the response
      if (result.data?.ghgReport?.id) {
        setGhgReportId(result.data.ghgReport.id.toString());
      }

      alert('✅ Dữ liệu đã được lưu thành công!');
      // Navigate to dashboard after successful save
      navigate('/dashboard');
    } else {
      alert(`❌ Lỗi khi lưu dữ liệu: ${result.error}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/facilities')}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} className="text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  {facilityId ? 'Thêm Báo cáo mới' : 'Thêm Cơ sở mới'}
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                  {facilityId
                    ? `Kiểm kê khí nhà kính cho cơ sở: ${form.facilityName || 'Đang tải...'}`
                    : 'Kiểm kê khí nhà kính theo ISO 14064-1:2018'}
                </p>
                {facilityId && existingReportYears.length > 0 && (
                  <p className="text-xs text-orange-600 mt-1">
                    ⚠️ Đã có báo cáo cho năm: {existingReportYears.join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <TabNavigation
        currentTab={currentTab}
        onTabChange={handleTabChange}
        completedTabs={completedTabs}
      />

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {renderTab()}

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center pt-6 border-t border-slate-200">
          <button
            type="button"
            onClick={() => {
              if (currentTab === 'general') {
                navigate('/facilities');
              } else {
                // Navigate back to previous tab
                const tabs: TabType[] = [
                  'general',
                  'scope1',
                  'scope2',
                  'scope3',
                  'overview',
                  'output',
                ];
                const currentIndex = tabs.indexOf(currentTab);
                if (currentIndex > 0) {
                  setCurrentTab(tabs[currentIndex - 1]);
                }
              }
            }}
            className="px-6 py-3 bg-white border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
          >
            {currentTab === 'general' ? 'Hủy bỏ' : 'Quay lại'}
          </button>

          <div className="flex gap-3">
            {currentTab !== 'output' && currentTab !== 'overview' && (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center gap-2 transition-all"
              >
                Tiếp theo <ChevronRight size={18} />
              </button>
            )}

            {currentTab === 'overview' && (
              <button
                type="button"
                onClick={handleSave}
                className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center gap-2 transition-all"
              >
                <Save size={18} /> Lưu & Hoàn thành
              </button>
            )}

            {currentTab === 'output' && (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-3 bg-slate-600 text-white rounded-lg font-bold hover:bg-slate-700 shadow-lg flex items-center gap-2 transition-all"
              >
                Xem kết quả <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddFacilityPage;
