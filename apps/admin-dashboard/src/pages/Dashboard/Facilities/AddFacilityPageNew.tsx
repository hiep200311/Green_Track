import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams, useParams, useLocation } from "react-router-dom";
import { Save, ArrowLeft, ChevronRight } from "lucide-react";

// Types & Constants
import { FacilityFormData, TabType, EmissionResults } from "./AddFacility/types";
import { ELECTRICITY_EF, WASTEWATER_EF } from "./AddFacility/constants";

// Components
import TabNavigation from "./AddFacility/TabNavigation";
import GeneralInfoTab from "./AddFacility/GeneralInfoTab";
import Scope1Tab from "./AddFacility/Scope1Tab";
import Scope2Tab from "./AddFacility/Scope2Tab";
import Scope3Tab from "./AddFacility/Scope3Tab";
import OverviewTab from "./AddFacility/OverviewTab";
import OutputTab from "./AddFacility/OutputTab";

// Services
import { saveCompleteFacility, getEnabledCategories } from "../../../services/facility.service";
import { api } from "../../../services/api";
import { useAuth } from "../../../contexts/AuthContext";
import { emissionCategoryHelper } from "../../../services/emission-category-helper";

const AddFacilityPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { reportId } = useParams<{ reportId?: string }>();
  const facilityId = searchParams.get('facilityId');
  const { user } = useAuth();
  
  // Check if this is onboarding flow
  const isOnboarding = location.pathname === '/onboarding/facility';
  
  const [currentTab, setCurrentTab] = useState<TabType>('general');
  const [completedTabs, setCompletedTabs] = useState<Set<TabType>>(new Set());
  const [ghgReportId, setGhgReportId] = useState<string | undefined>(undefined);
  const [existingReportYears, setExistingReportYears] = useState<number[]>([]);
  const [isLoadingFacility, setIsLoadingFacility] = useState(false);
  const [isViewingOutput, setIsViewingOutput] = useState(false);
  const [enabledCategories, setEnabledCategories] = useState<string[]>([]);
  const [scope3Enabled, setScope3Enabled] = useState(true);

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
    facilityName: "", capacity: "", address: "", businessLicense: "",
    repName: "", repDob: "", repNationality: "Việt Nam", repTitle: "", repContactAddress: "",
    
    // 2. Danh mục thiết bị
    machineList: [],

    // 3. Quy trình sản xuất (multiple processes)
    productionProcesses: [],

    // 4. Công trình xử lý (nước thải/khí thải/chất thải rắn)
    wastewaterProcesses: [],
    
    // REPORT-LEVEL DATA (reset each year)
    // 5. Quy mô
    landArea: "", boundaryMethod: 'OPERATIONAL_CONTROL', projectLocation: "", reportBoundaryDescription: "", 
    emissionSources: [], // Phạm vi nhận diện nguồn phát thải
    workerCount: "", designCapacity: "", initialCapital: "",
    // Thông tin thời gian làm việc
    workHoursPerShift: "", shiftsPerDay: "", workingDaysPerMonth: "",
    orgChartImage: null, orgChartImageUrl: undefined,
    productOutputs: [], // Sản phẩm/Sản lượng
    carbonSinks: [], // Bể hấp thụ KNK
    
    // 6. Địa lý
    boundaryEast: "", boundaryWest: "", boundarySouth: "", boundaryNorth: "",

    // 7. Hạ tầng
    infrastructureList: [{ name: "Nhà xưởng", area: "" }, { name: "Văn phòng", area: "" }],

    // 8. Scope 1 Data
    fixedCombustion: [],
    mobileCombustion: [],
    fugitiveEmissions: [],
    wastewater: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "" })),

    // 9. Scope 2 Data
    electricity: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "", dataSource: "Hóa đơn điện lực" })),

    // 10. Scope 3 Data
    scope3Emissions: [],
  });

  // --- FETCH FACILITY DATA WHEN facilityId IS PROVIDED ---
  useEffect(() => {
    const loadFacilityData = async () => {
      if (!facilityId) return;

      setIsLoadingFacility(true);
      try {
        // Load enabled categories
        const categories = await getEnabledCategories(facilityId);
        setEnabledCategories(categories);

        // Check if Scope 3 is enabled
        if (user?.companyId) {
          const isEnabled = await emissionCategoryHelper.isScope3Enabled(parseInt(user.companyId));
          setScope3Enabled(isEnabled);
        }

        const response = await api.get(`/facilities/${facilityId}`);
        const facilityData = response.data;

        // Get existing report years to prevent duplicates
        const reportYears = facilityData.ghgReports?.map((r: any) => r.reportYear) || [];
        setExistingReportYears(reportYears);

        // Pre-fill facility-level fields (editable, not read-only)
        setForm(prev => ({
          ...prev,
          selectedFacilityId: facilityId,
          // 1. Thông tin chung
          facilityName: facilityData.name || "",
          capacity: facilityData.capacity || "",
          address: facilityData.address || "",
          businessLicense: facilityData.businessLicense || "",
          
          // 2. Đại diện pháp luật (lấy người đầu tiên)
          repName: facilityData.legalRepresentatives?.[0]?.fullName || "",
          repDob: facilityData.legalRepresentatives?.[0]?.dateOfBirth 
            ? new Date(facilityData.legalRepresentatives[0].dateOfBirth).toISOString().split('T')[0] 
            : "",
          repNationality: facilityData.legalRepresentatives?.[0]?.nationality || "Việt Nam",
          repTitle: facilityData.legalRepresentatives?.[0]?.positionTitle || "",
          repContactAddress: facilityData.legalRepresentatives?.[0]?.contactAddress || "",
          
          // 3. Danh mục thiết bị
          machineList: facilityData.equipments?.map((eq: any) => ({
            equipmentName: eq.equipmentName,
            brand: eq.brand || "",
            capacity: eq.capacity || "",
            fuelType: eq.fuelType || "",
            quantity: eq.quantity?.toString() || "",
            notes: eq.notes || "",
          })) || [],
          
          // 4. Quy trình sản xuất (multiple processes)
          productionProcesses: facilityData.productionProcesses?.map((p: any) => ({
            id: p.id?.toString(),
            image: null,
            imageUrl: p.processImageUrl,
            description: p.description || "",
          })) || [],
          
          // 5. Công trình xử lý (multiple processes)
          wastewaterProcesses: facilityData.wastewaterTreatmentProcesses?.map((p: any) => ({
            id: p.id?.toString(),
            treatmentType: p.treatmentType || 'WASTEWATER',
            hasTreatment: p.hasTreatment || true,
            image: null,
            imageUrl: p.processImageUrl,
            description: p.description || "",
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

  // --- FETCH REPORT DATA WHEN reportId IS PROVIDED (FOR VIEWING OUTPUT) ---
  useEffect(() => {
    const loadReportData = async () => {
      if (!reportId) return;

      setIsLoadingFacility(true);
      setIsViewingOutput(true);
      try {
        const response = await api.get(`/ghg-reports/${reportId}/full`);
        const data = response.data;

        console.log('✅ Loaded report data for output view:', data);

        // Set ghgReportId for OutputTab
        setGhgReportId(reportId);

        // Map data to form (similar to EditReportPage)
        setForm(prev => ({
          ...prev,
          selectedFacilityId: data.facilityId,
          reportYear: data.reportYear,
          reportPeriodStart: data.periodStart ? data.periodStart.split('T')[0] : `${new Date().getFullYear()}-01-01`,
          reportPeriodEnd: data.periodEnd ? data.periodEnd.split('T')[0] : `${new Date().getFullYear()}-12-31`,
          reportControlMethod: data.controlMethod || 'control',
          reportDescription: data.description || '',
          facilityName: data.facility?.name || "",
          capacity: data.facility?.capacity || "",
          address: data.facility?.address || "",
          businessLicense: data.facility?.businessLicense || "",
          repName: data.facility?.legalRepresentatives?.[0]?.fullName || "",
          repDob: data.facility?.legalRepresentatives?.[0]?.dateOfBirth 
            ? new Date(data.facility.legalRepresentatives[0].dateOfBirth).toISOString().split('T')[0] 
            : "",
          repNationality: data.facility?.legalRepresentatives?.[0]?.nationality || "Việt Nam",
          repTitle: data.facility?.legalRepresentatives?.[0]?.positionTitle || "",
          repContactAddress: data.facility?.legalRepresentatives?.[0]?.contactAddress || "",
          machineList: data.facility?.equipments?.map((eq: any) => ({
            equipmentName: eq.equipmentName || "",
            brand: eq.brand || "",
            capacity: eq.capacity || "",
            fuelType: eq.fuelType || "",
            quantity: eq.quantity?.toString() || "1",
            notes: eq.notes || "",
          })) || [],
          productionProcesses: data.facility?.productionProcess ? [{
            id: data.facility.productionProcess.id?.toString(),
            image: null,
            imageUrl: data.facility.productionProcess.processImageUrl,
            description: data.facility.productionProcess.description || "",
          }] : [],
          wastewaterProcesses: data.facility?.wastewaterTreatmentProcess ? [{
            id: data.facility.wastewaterTreatmentProcess.id?.toString(),
            treatmentType: data.facility.wastewaterTreatmentProcess.treatmentType || 'WASTEWATER',
            hasTreatment: data.facility.wastewaterTreatmentProcess.hasTreatment,
            image: null,
            imageUrl: data.facility.wastewaterTreatmentProcess.processImageUrl,
            description: data.facility.wastewaterTreatmentProcess.description || "",
          }] : [],
          landArea: data.reportScale?.facilityAreaM2?.toString() || "",
          boundaryMethod: data.reportScale?.boundaryMethod || 'OPERATIONAL_CONTROL',
          projectLocation: data.reportScale?.projectLocation || "",
          reportBoundaryDescription: data.reportScale?.emissionBoundaryDesc || "",
          workerCount: data.reportScale?.laborCount?.toString() || "",
          workHoursPerShift: data.reportScale?.workHoursPerShift?.toString() || "",
          shiftsPerDay: data.reportScale?.shiftsPerDay?.toString() || "",
          workingDaysPerMonth: data.reportScale?.workingDaysPerMonth?.toString() || "",
          designCapacity: data.reportScale?.designCapacity?.toString() || "",
          initialCapital: data.reportScale?.initialCapital?.toString() || "",
          orgChartImage: null,
          orgChartImageUrl: data.reportScale?.orgChartImageUrl,
          productOutputs: data.reportScale?.productOutputs?.map((p: any) => ({
            id: p.id?.toString(),
            productName: p.productName || "",
            unit: p.unit || "",
            quantity: p.quantity?.toString() || "",
            notes: p.notes || "",
          })) || [],
          carbonSinks: data.reportScale?.carbonSinks?.map((c: any) => ({
            id: c.id?.toString(),
            sinkType: c.sinkType || "",
            area: c.area?.toString() || "",
            description: c.description || "",
            sequestrationRate: c.sequestrationRate?.toString() || "",
          })) || [],
          boundaryEast: data.reportScale?.boundaryEast || "",
          boundaryWest: data.reportScale?.boundaryWest || "",
          boundarySouth: data.reportScale?.boundarySouth || "",
          boundaryNorth: data.reportScale?.boundaryNorth || "",
          infrastructureList: data.reportScale?.infrastructure?.map((inf: any) => ({
            name: inf.name || "",
            area: inf.area?.toString() || "",
          })) || [{ name: "Nhà xưởng", area: "" }],
          fixedCombustion: data.scope1?.fixedCombustion?.map((fc: any) => ({
            id: fc.id?.toString(),
            fuelType: fc.fuelType || "",
            fuelUnit: fc.fuelUnit || "",
            emissionFactor: fc.emissionFactor?.toString() || "",
            dataSource: fc.dataSource || "",
            monthlyData: fc.monthlyData?.map((md: any) => ({
              month: md.month,
              consumption: md.consumption?.toString() || "",
            })) || [],
          })) || [],
          mobileCombustion: data.scope1?.mobileCombustion?.map((mc: any) => ({
            id: mc.id?.toString(),
            vehicleType: mc.vehicleType || "",
            fuelType: mc.fuelType || "",
            fuelUnit: mc.fuelUnit || "",
            emissionFactor: mc.emissionFactor?.toString() || "",
            dataSource: mc.dataSource || "",
            monthlyData: mc.monthlyData?.map((md: any) => ({
              month: md.month,
              consumption: md.consumption?.toString() || "",
            })) || [],
          })) || [],
          fugitiveEmissions: data.scope1?.fugitiveEmissions?.map((fe: any) => ({
            id: fe.id?.toString(),
            refrigerantType: fe.refrigerantType || "",
            emissionFactor: fe.emissionFactor?.toString() || "",
            dataSource: fe.dataSource || "",
            monthlyData: fe.monthlyData?.map((md: any) => ({
              month: md.month,
              consumption: md.consumption?.toString() || "",
            })) || [],
          })) || [],
          wastewater: data.scope1?.wastewater?.map((ww: any) => ({
            month: ww.month,
            val1: ww.bod?.toString() || "",
            val2: ww.cod?.toString() || "",
          })) || Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "" })),
          electricity: data.scope2?.electricity?.map((el: any) => ({
            month: el.month,
            val1: el.consumption?.toString() || "",
            val2: el.emissionFactor?.toString() || "",
            dataSource: el.dataSource || "Hóa đơn điện lực",
          })) || Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "", dataSource: "Hóa đơn điện lực" })),
          scope3Emissions: data.scope3?.indirectEmissions?.map((s3: any) => ({
            id: s3.id?.toString(),
            category: s3.category || "",
            description: s3.description || "",
            emissionValue: s3.emissionValue?.toString() || "",
            unit: s3.unit || "",
            dataSource: s3.dataSource || "",
          })) || [],
        }));

        // Set all tabs as completed and go to output
        setCompletedTabs(new Set(['general', 'scope1', 'scope2', 'scope3', 'overview', 'output']));
        setCurrentTab('output');

      } catch (error) {
        console.error('❌ Error loading report:', error);
        alert('Lỗi khi tải dữ liệu báo cáo');
      } finally {
        setIsLoadingFacility(false);
      }
    };

    loadReportData();
  }, [reportId]);

  // --- HANDLERS ---
  const handleChange = (field: keyof FacilityFormData, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleDeepChange = (list: keyof FacilityFormData, index: number, field: string, value: any) => {
    setForm(prev => ({
      ...prev,
      // @ts-ignore
      [list]: prev[list].map((item, i) => i === index ? { ...item, [field]: value } : item)
    }));
  };

  const addRow = (list: keyof FacilityFormData, template: any) => {
    // @ts-ignore
    setForm(prev => ({ ...prev, [list]: [...prev[list], template] }));
  };

  const removeRow = (list: keyof FacilityFormData, index: number) => {
    // @ts-ignore
    setForm(prev => ({ ...prev, [list]: prev[list].filter((_, i) => i !== index) }));
  };

  // --- VALIDATION ---
  const validateTab = (tab: TabType): boolean => {
    switch (tab) {
      case 'general':
        // Validate year not duplicate
        if (facilityId && existingReportYears.includes(form.reportYear)) {
          alert(`❌ Năm báo cáo ${form.reportYear} đã tồn tại cho cơ sở này. Vui lòng chọn năm khác.`);
          return false;
        }
        if (!form.facilityName || !form.address || !form.capacity || form.machineList.length === 0) {
          alert('❌ Vui lòng điền đầy đủ thông tin');
          return false;
        }
        return true;
      case 'scope1':
        if (form.fixedCombustion.length === 0 && form.mobileCombustion.length === 0 && form.fugitiveEmissions.length === 0) {
          alert('❌ Vui lòng nhập ít nhất một nguồn phát thải Scope 1 (đốt cháy cố định, di động hoặc phát tán).');
          return false;
        }
        return true;
      case 'scope2':
        if (!form.electricity.some(item => parseFloat(item.val1) > 0)) {
          alert('❌ Vui lòng nhập dữ liệu tiêu thụ điện ít nhất một tháng.');
          return false;
        }
        return true;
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
      setCompletedTabs(prev => new Set([...prev, currentTab]));
      
      const tabs: TabType[] = scope3Enabled 
        ? ['general', 'scope1', 'scope2', 'scope3', 'overview', 'output']
        : ['general', 'scope1', 'scope2', 'overview', 'output'];
      const currentIndex = tabs.indexOf(currentTab);
      if (currentIndex < tabs.length - 1) {
        setCurrentTab(tabs[currentIndex + 1]);
      }
    } 
  };

  // --- CALCULATION ---
  const results: EmissionResults = useMemo(() => {
    const fixed = form.fixedCombustion.reduce((acc, item) => 
      acc + (parseFloat(item.activityData) || 0) * (item.factor || 0), 0) / 1000;
    
    const mobile = form.mobileCombustion.reduce((acc, item) => 
      acc + (parseFloat(item.activityData) || 0) * (item.factor || 0), 0) / 1000;
    
    const fugitive = form.fugitiveEmissions.reduce((acc, item) => 
      acc + ((parseFloat(item.topUpAmount) || 0) * (item.gwp || 0)), 0) / 1000;
    
    const wastewater = form.wastewater.reduce((acc, item) => 
      acc + ((parseFloat(item.val1) || 0) * (parseFloat(item.val2) || 0) * WASTEWATER_EF), 0) / 1000;
    
    const electricity = form.electricity.reduce((acc, item) => 
      acc + (parseFloat(item.val1) || 0) * ELECTRICITY_EF, 0) / 1000;

    // Scope 3 - user inputs directly in tCO2e
    const scope3 = form.scope3Emissions?.reduce((acc, item) => 
      acc + (parseFloat(item.emissionValue) || 0), 0) || 0;

    const scope1Total = fixed + mobile + fugitive + wastewater;
    const scope2Total = electricity;
    const scope3Total = scope3;
    const total = scope1Total + scope2Total + scope3Total;

    return { fixed, mobile, fugitive, wastewater, scope1Total, scope2Total, scope3Total, total };
  }, [form]);

  // --- RENDER CURRENT TAB ---
  const renderTab = () => {
    switch (currentTab) {
      case 'general':
        return (
          <GeneralInfoTab 
            form={form} 
            onChange={handleChange} 
            onDeepChange={handleDeepChange}
            onAddRow={addRow}
            onRemoveRow={removeRow}
            isEditingReport={!!reportId}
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
            enabledCategories={enabledCategories}
          />
        );
      case 'scope2':
        return (
          <Scope2Tab 
            form={form} 
            onDeepChange={handleDeepChange}
            enabledCategories={enabledCategories}
          />
        );
      case 'scope3':
        if (!scope3Enabled) {
          // Skip to next tab if scope3 is disabled
          return null;
        }
        return (
          <Scope3Tab 
            form={form} 
            onDeepChange={handleDeepChange}
            onAddRow={addRow}
            onRemoveRow={removeRow}
            setForm={setForm}
            enabledCategories={enabledCategories}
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
    // Get companyId from authenticated user
    if (!user?.companyId) {
      alert('❌ Lỗi: Không tìm thấy thông tin công ty. Vui lòng đăng xuất và đăng nhập lại.');
      return;
    }

    const companyId = parseInt(user.companyId);

    console.log('Saving facility data:', form);
    console.log('Company ID:', companyId);
    console.log('Emission results:', results);

    const result = await saveCompleteFacility(form, companyId);

    if (result.success) {
      // Store ghgReportId from the response
      if (result.data?.ghgReport?.id) {
        setGhgReportId(result.data.ghgReport.id.toString());
      }
      
      if (isOnboarding) {
        alert('✅ Hoàn tất thiết lập! Chào mừng bạn đến với GreenTrack.');
        // Force full page navigation to dashboard to bypass OnboardingGuard re-check
        window.location.href = '/dashboard';
      } else {
        alert('✅ Dữ liệu đã được lưu thành công!');
        // Set all tabs as completed and go to output tab
        setCompletedTabs(new Set(['general', 'scope1', 'scope2', 'scope3', 'overview', 'output']));
        setCurrentTab('output');
      }
    } else {
      alert(`❌ Lỗi khi lưu dữ liệu: ${result.error}`);
    }
  };

  return (
    <div className={isOnboarding 
      ? "min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-start justify-center py-6 px-4"
      : "min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800"
    }>
      {isOnboarding && (
        <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Onboarding Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
            <h1 className="text-2xl font-bold">Thêm Cơ sở đầu tiên</h1>
            <p className="text-blue-100 text-sm mt-1">Bước 2/2: Tạo cơ sở và kiểm kê khí nhà kính năm đầu tiên</p>
          </div>

          {/* Progress Bar */}
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="font-medium text-slate-500 text-sm">Thông tin công ty</span>
              </div>
              <div className="flex-1 h-0.5 bg-blue-600"></div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">2</div>
                <span className="font-medium text-slate-900 text-sm">Cơ sở đầu tiên</span>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="px-6 pt-4">
            <TabNavigation
              currentTab={currentTab}
              setCurrentTab={setCurrentTab}
              completedTabs={completedTabs}
              scope3Enabled={scope3Enabled}
            />
          </div>

          {/* Content */}
          <div className="px-6 pb-6">
            {renderTab()}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-slate-200 mt-6">
              <button 
                type="button" 
                onClick={() => {
                  if (currentTab === 'general') {
                    navigate("/onboarding/company");
                  } else {
                    const tabs: TabType[] = scope3Enabled 
                      ? ['general', 'scope1', 'scope2', 'scope3', 'overview', 'output']
                      : ['general', 'scope1', 'scope2', 'overview', 'output'];
                    const currentIndex = tabs.indexOf(currentTab);
                    if (currentIndex > 0) {
                      setCurrentTab(tabs[currentIndex - 1]);
                    }
                  }
                }}
                className="px-6 py-3 bg-white border-2 border-slate-200 rounded-lg font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                {currentTab === 'general' ? 'Quay lại công ty' : 'Quay lại'}
              </button>

              {currentTab !== 'output' && currentTab !== 'overview' && (
                <button 
                  type="button" 
                  onClick={handleNext}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg flex items-center gap-2 transition-all"
                >
                  Tiếp theo <ChevronRight size={18}/>
                </button>
              )}

              {currentTab === 'overview' && !isViewingOutput && (
                <button 
                  type="button" 
                  onClick={handleSave}
                  className="px-8 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-lg flex items-center gap-2 transition-all"
                >
                  <Save size={18}/> Hoàn tất thiết lập
                </button>
              )}
              
              {currentTab === 'output' && !isViewingOutput && (
                <button 
                  type="button" 
                  onClick={handleNext}
                  className="px-6 py-3 bg-slate-600 text-white rounded-lg font-bold hover:bg-slate-700 shadow-lg flex items-center gap-2 transition-all"
                >
                  Xem kết quả <ChevronRight size={18}/>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {!isOnboarding && (
        <>
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigate('/facilities')} 
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} className="text-slate-600" />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-800">
                  {isViewingOutput ? 'Kết quả kiểm kê khí nhà kính' : (facilityId ? 'Thêm Báo cáo mới' : 'Thêm Cơ sở mới')}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {facilityId 
                    ? `Kiểm kê khí nhà kính cho cơ sở: ${form.facilityName || 'Đang tải...'}`
                    : 'Kiểm kê khí nhà kính theo ISO 14064-1:2018'
                  }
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
        scope3Enabled={scope3Enabled}
      />

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8">
        {renderTab()}

        {/* Navigation Buttons */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-0 pt-4 sm:pt-6 border-t border-slate-200">
          <button 
            type="button" 
            onClick={() => {
              if (currentTab === 'general') {
                // If onboarding, go back to company setup, else to facilities list
                navigate(isOnboarding ? "/onboarding/company" : "/facilities");
              } else if (currentTab === 'output' && isViewingOutput) {
                // When viewing output, navigate appropriately
                navigate(isOnboarding ? "/dashboard" : "/facilities");
              } else if (currentTab === 'output' && !isViewingOutput) {
                // After saving, navigate appropriately
                navigate(isOnboarding ? "/dashboard" : "/facilities");
              } else {
                // Navigate back to previous tab
                const tabs: TabType[] = scope3Enabled 
                  ? ['general', 'scope1', 'scope2', 'scope3', 'overview', 'output']
                  : ['general', 'scope1', 'scope2', 'overview', 'output'];
                const currentIndex = tabs.indexOf(currentTab);
                if (currentIndex > 0) {
                  setCurrentTab(tabs[currentIndex - 1]);
                }
              }
            }}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white border border-slate-300 rounded-lg font-medium text-sm sm:text-base text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
          >
            {currentTab === 'general' ? 'Hủy bỏ' : (currentTab === 'output' ? 'Quay lại danh sách' : 'Quay lại')}
          </button>
          
          <div className="flex gap-3">
            {currentTab !== 'output' && currentTab !== 'overview' && !isViewingOutput && (
              <button 
                type="button" 
                onClick={handleNext}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-emerald-600 text-white rounded-lg text-sm sm:text-base font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 transition-all"
              >
                Tiếp theo <ChevronRight size={18}/>
              </button>
            )}

            {currentTab === 'overview' && !isViewingOutput && (
              <button 
                type="button" 
                onClick={handleSave}
                className="px-4 sm:px-6 md:px-8 py-2.5 sm:py-3 bg-emerald-600 text-white rounded-lg text-sm sm:text-base font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 transition-all"
              >
                <Save size={18}/> Lưu & Hoàn thành
              </button>
            )}
            
            {currentTab === 'output' && !isViewingOutput && (
              <button 
                type="button" 
                onClick={handleNext}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-slate-600 text-white rounded-lg text-sm sm:text-base font-bold hover:bg-slate-700 shadow-lg flex items-center justify-center gap-2 transition-all"
              >
                Xem kết quả <ChevronRight size={18}/>
              </button>
            )}
          </div>
        </div>
      </main>
        </>
      )}
    </div>
  );
};

export default AddFacilityPage;
