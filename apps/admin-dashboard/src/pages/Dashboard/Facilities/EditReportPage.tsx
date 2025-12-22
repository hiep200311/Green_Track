import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

// Types & Constants
import {
  FacilityFormData,
  TabType,
  EmissionResults,
} from './AddFacility/types';
import { ELECTRICITY_EF, WASTEWATER_EF } from './AddFacility/constants';

// Components
import TabNavigation from './AddFacility/TabNavigation';
import GeneralInfoTab from './AddFacility/GeneralInfoTab';
import Scope1Tab from './AddFacility/Scope1Tab';
import Scope2Tab from './AddFacility/Scope2Tab';
import Scope3Tab from './AddFacility/Scope3Tab';
import OverviewTab from './AddFacility/OverviewTab';
import OutputTab from './AddFacility/OutputTab';

// Services
import { api } from '../../../services/api';
import {
  updateCompleteReport,
  getEnabledCategories,
} from '../../../services/facility.service';
import { useAuth } from '../../../contexts/AuthContext';
import { emissionCategoryHelper } from '../../../services/emission-category-helper';

const EditReportPage: React.FC = () => {
  const navigate = useNavigate();
  const { facilityId, reportId } = useParams<{
    facilityId: string;
    reportId: string;
  }>();
  const { user } = useAuth();

  const [currentTab, setCurrentTab] = useState<TabType>('general');
  const [completedTabs, setCompletedTabs] = useState<Set<TabType>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [existingReportYears, setExistingReportYears] = useState<number[]>([]);
  const [enabledCategories, setEnabledCategories] = useState<string[]>([]);
  const [scope3Enabled, setScope3Enabled] = useState(true);

  // --- INITIAL STATE ---
  const [form, setForm] = useState<FacilityFormData>({
    // NEW: Facility & Report Selection
    selectedFacilityId: facilityId,
    reportYear: new Date().getFullYear(),
    reportPeriodStart: `${new Date().getFullYear()}-01-01`,
    reportPeriodEnd: `${new Date().getFullYear()}-12-31`,
    reportControlMethod: 'control',
    reportDescription: '',

    // FACILITY-LEVEL DATA
    facilityName: '',
    capacity: '',
    address: '',
    provinceCode: '',
    districtCode: '',
    businessLicense: '',
    repName: '',
    repDob: '',
    repNationality: 'Việt Nam',
    repCccd: '',
    repPhone: '',
    repEmail: '',
    repTitle: '',
    repContactAddress: '',
    machineList: [],

    // Production processes (array)
    productionProcesses: [],

    // Wastewater processes (array)
    wastewaterProcesses: [],

    // REPORT-LEVEL DATA
    landArea: '',
    boundaryMethod: 'OPERATIONAL_CONTROL',
    projectLocation: '',
    reportBoundaryDescription: '',
    emissionSources: [],
    workerCount: '',
    workHoursPerShift: '',
    shiftsPerDay: '',
    workingDaysPerMonth: '',
    designCapacity: '',
    initialCapital: '',
    orgChartImage: null,
    orgChartImageUrl: undefined,
    productOutputs: [],
    carbonSinks: [],
    boundaryEast: '',
    boundaryWest: '',
    boundarySouth: '',
    boundaryNorth: '',
    infrastructureList: [{ name: 'Nhà xưởng', area: '' }],
    fixedCombustion: [],
    mobileCombustion: [],
    fugitiveEmissions: [],
    wastewater: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      val1: '',
      val2: '',
    })),
    electricity: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      val1: '',
      val2: '',
      dataSource: 'Hóa đơn điện lực',
    })),
    scope3Emissions: [],
  });

  // --- FETCH FULL REPORT DATA ---
  useEffect(() => {
    const loadReportData = async () => {
      if (!reportId) {
        console.error('❌ No reportId provided');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        // Load enabled categories first
        if (facilityId) {
          const categories = await getEnabledCategories(facilityId);
          console.log('[edit-report] enabled categories for facility', facilityId, categories);
          setEnabledCategories(categories);
        }

        // Check if Scope 3 is enabled
        if (user?.companyId) {
          const parsedCompanyId = parseInt(user.companyId as any);
          console.log('[edit-report] checking scope3 for companyId:', user.companyId, 'parsed:', parsedCompanyId);
          const isEnabled = await emissionCategoryHelper.isScope3Enabled(parsedCompanyId);
          console.log('[edit-report] scope3Enabled ->', isEnabled);
          setScope3Enabled(isEnabled);
        }

        const response = await api.get(`/ghg-reports/${reportId}/full`);
        const data = response.data;

        console.log('✅ Loaded full report data:', data);

        // Map data to form
        setForm((prev) => ({
          ...prev,
          // Report metadata
          selectedFacilityId: data.facilityId || facilityId,
          reportYear: data.reportYear || new Date().getFullYear(),
          reportPeriodStart: data.periodStart
            ? data.periodStart.split('T')[0]
            : `${new Date().getFullYear()}-01-01`,
          reportPeriodEnd: data.periodEnd
            ? data.periodEnd.split('T')[0]
            : `${new Date().getFullYear()}-12-31`,
          reportControlMethod: data.controlMethod || 'control',
          reportDescription: data.description || '',

          // Facility data
          facilityName: data.facility?.name || '',
          capacity: data.facility?.capacity || '',
          address: data.facility?.address || '',
          provinceCode: data.facility?.provinceCode || '',
          districtCode: data.facility?.districtCode || '',
          businessLicense: data.facility?.businessLicense || '',

          // Legal representative
          repName: data.facility?.legalRepresentatives?.[0]?.fullName || '',
          repDob: data.facility?.legalRepresentatives?.[0]?.dateOfBirth
            ? new Date(data.facility.legalRepresentatives[0].dateOfBirth)
                .toISOString()
                .split('T')[0]
            : '',
          repNationality:
            data.facility?.legalRepresentatives?.[0]?.nationality || 'Việt Nam',
          repCccd: data.facility?.legalRepresentatives?.[0]?.cccd || '',
          repPhone: data.facility?.legalRepresentatives?.[0]?.phone || '',
          repEmail: data.facility?.legalRepresentatives?.[0]?.email || '',
          repTitle:
            data.facility?.legalRepresentatives?.[0]?.positionTitle || '',
          repContactAddress:
            data.facility?.legalRepresentatives?.[0]?.contactAddress || '',

          // Equipment
          machineList:
            data.facility?.equipments?.map((eq: any) => ({
              name: eq.equipmentName || '',
              brand: eq.brand || '',
              capacity: eq.capacity || '',
              fuelType: eq.fuelType || '',
              quantity: eq.quantity?.toString() || '1',
            })) || [],

          // Production processes (array - backend returns singular object)
          productionProcesses: data.facility?.productionProcess
            ? [
                {
                  id: data.facility.productionProcess.id?.toString(),
                  image: null,
                  imageUrl:
                    data.facility.productionProcess.processImageUrl ||
                    undefined,
                  description:
                    data.facility.productionProcess.description || '',
                },
              ]
            : [],

          // Wastewater processes (array - backend returns singular object)
          wastewaterProcesses: data.facility?.wastewaterTreatmentProcess
            ? [
                {
                  id: data.facility.wastewaterTreatmentProcess.id?.toString(),
                  treatmentType:
                    data.facility.wastewaterTreatmentProcess.treatmentType ||
                    'WASTEWATER',
                  hasTreatment:
                    data.facility.wastewaterTreatmentProcess.hasTreatment ||
                    false,
                  image: null,
                  imageUrl:
                    data.facility.wastewaterTreatmentProcess.processImageUrl ||
                    undefined,
                  description:
                    data.facility.wastewaterTreatmentProcess.description || '',
                },
              ]
            : [],

          // Report scale
          landArea: data.reportScale?.facilityAreaM2?.toString() || '',
          boundaryMethod:
            data.reportScale?.boundaryMethod || 'OPERATIONAL_CONTROL',
          projectLocation: data.reportScale?.projectLocation || '',
          reportBoundaryDescription:
            data.reportScale?.emissionBoundaryDesc || '',
          workerCount: data.reportScale?.laborCount?.toString() || '',
          workHoursPerShift:
            data.reportScale?.workHoursPerShift?.toString() || '',
          shiftsPerDay: data.reportScale?.shiftsPerDay?.toString() || '',
          workingDaysPerMonth:
            data.reportScale?.workingDaysPerMonth?.toString() || '',
          orgChartImageUrl: data.reportScale?.orgChartImageUrl || undefined,
          designCapacity: data.reportScale?.designCapacity || '',
          initialCapital:
            data.reportScale?.initialCharterCapital?.toString() || '',

          // Geographic boundaries
          boundaryEast: data.reportGeographicBoundary?.eastBoundary || '',
          boundaryWest: data.reportGeographicBoundary?.westBoundary || '',
          boundarySouth: data.reportGeographicBoundary?.southBoundary || '',
          boundaryNorth: data.reportGeographicBoundary?.northBoundary || '',

          // Infrastructure
          infrastructureList: data.reportConstructionItems?.map(
            (item: any) => ({
              name: item.itemName || '',
              area: item.areaM2?.toString() || '',
            }),
          ) || [
            { name: 'Nhà xưởng', area: '' },
            { name: 'Văn phòng', area: '' },
          ],

          // Product Outputs
          productOutputs:
            data.reportScale?.productOutputs?.map((item: any) => ({
              id: item.id,
              sortOrder: item.sortOrder || 1,
              productName: item.productName || '',
              unit: item.unit || '',
              outputAmount: item.outputAmount?.toString() || '',
            })) || [],

          // Carbon Sinks
          carbonSinks:
            data.reportScale?.carbonSinks?.map((item: any) => ({
              id: item.id,
              sinkType: item.sinkType || '',
              areaHa: item.areaHa?.toString() || '',
              absorptionFactor: item.absorptionFactor || 2.0,
              absorptionTCo2: item.absorptionTCo2,
              isDisplayed: item.isDisplayed ?? true,
            })) || [],

          // Scope 1 - Stationary combustion
          fixedCombustion:
            data.scope1StationaryCombustions?.map((item: any) => ({
              fuelType: item.fuelType || '',
              unit: item.unit || '',
              activityData: item.amount?.toString() || '',
              dataSource: item.dataSource || '',
            })) || [],

          // Scope 1 - Mobile combustion
          mobileCombustion:
            data.scope1MobileCombustions?.map((item: any) => ({
              fuelType: item.fuelType || '',
              unit: item.unit || '',
              activityData: item.amount?.toString() || '',
              dataSource: item.dataSource || '',
            })) || [],

          // Scope 1 - Refrigerant leakage
          fugitiveEmissions:
            data.scope1RefrigerantLeakages?.map((item: any) => ({
              sourceName: item.sourceName || '',
              refrigerant: item.refrigerantType || '',
              topUpAmount: item.rechargeAmount?.toString() || '',
              quantity: item.equipmentCount?.toString() || '1',
              dataSource: item.dataSource || '',
            })) || [],

          // Scope 1 - Wastewater
          wastewater: Array.from({ length: 12 }, (_, i) => {
            const monthData = data.domesticWastewaterEmissions?.find(
              (item: any) => item.month === i + 1,
            );
            return {
              month: i + 1,
              val1: monthData?.workingDays?.toString() || '',
              val2: monthData?.employeeCount?.toString() || '',
            };
          }),

          // Scope 2 - Electricity
          electricity: Array.from({ length: 12 }, (_, i) => {
            const monthData = data.scope2ElectricityEmissions?.find(
              (item: any) => item.month === i + 1,
            );
            return {
              month: i + 1,
              val1: monthData?.electricityAmount?.toString() || '',
              val2: '', // Not used
              dataSource: monthData?.dataSource || 'Hóa đơn điện lực',
            };
          }),

          // Emission sources
          emissionSources:
            data.ghgEmissionScopes?.map((item: any) => ({
              scope: item.scope || 'scope1',
              category: item.category || '',
              source: item.sourceName || '',
              ghg: item.ghgEmitted || '',
              activity: item.activityOrEquipment || '',
            })) || [],

          // Scope 3 Emissions
          scope3Emissions:
            data.scope3IndirectEmissions?.map((item: any) => ({
              category: item.category || 'CAT3_TRANSPORT',
              itemName: item.itemName || '',
              emissionValue: item.emissionValue?.toString() || '',
              unit: item.unit || 'tCO2e',
            })) || [],
        }));
      } catch (error) {
        console.error('❌ Error loading report:', error);
        toast.error('Lỗi tải dữ liệu', {
          description: 'Hệ thống không thể truy xuất dữ liệu báo cáo này.',
          icon: (
            <div className="w-11 h-11 bg-rose-50 rounded-[1.25rem] flex items-center justify-center border border-rose-100/30 shadow-sm shrink-0">
              <AlertCircle size={20} className="text-rose-500" />
            </div>
          ),
        });
        navigate('/facilities');
      } finally {
        setIsLoading(false);
      }
    };

    loadReportData();
  }, [reportId, navigate]);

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
        return !!(
          form.facilityName &&
          form.address &&
          form.capacity &&
          form.machineList.length > 0
        );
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
        return true;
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

      const tabs: TabType[] = scope3Enabled
        ? ['general', 'scope1', 'scope2', 'scope3', 'overview', 'output']
        : ['general', 'scope1', 'scope2', 'overview', 'output'];
      const currentIndex = tabs.indexOf(currentTab);
      if (currentIndex < tabs.length - 1) {
        setCurrentTab(tabs[currentIndex + 1]);
      }
    } else {
      toast.warning('Thông tin chưa hoàn thiện', {
        description:
          'Vui lòng điền đầy đủ thông tin bắt buộc trước khi tiếp tục.',
        icon: <AlertCircle size={18} className="text-amber-500" />,
        className: 'rounded-2xl border-0 shadow-lg p-6 bg-white',
      });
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
        return <OutputTab results={results} ghgReportId={reportId} />;
      default:
        return null;
    }
  };

  const handleSave = async () => {
    if (!reportId || !facilityId) {
      toast.error('Thiếu thông tin', {
        description: 'Không tìm thấy ID báo cáo hoặc cơ sở.',
        icon: (
          <div className="w-11 h-11 bg-rose-50 rounded-[1.25rem] flex items-center justify-center border border-rose-100/30 shadow-sm shrink-0">
            <AlertCircle size={20} className="text-rose-500" />
          </div>
        ),
      });
      return;
    }

    try {
      const loadingToastId = toast.loading('Đang cập nhật...', {
        description: 'Hệ thống đang xử lý thay đổi báo cáo của bạn.',
      });

      const result = await updateCompleteReport(reportId, facilityId, form);

      toast.dismiss(loadingToastId);

      if (result.success) {
        toast.success('Hợp nhất dữ liệu thành công', {
          description: 'Báo cáo KNK đã được cập nhật vào kho lưu trữ.',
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

        setTimeout(() => navigate('/facilities'), 1000);
      } else {
        toast.error('Cập nhật thất bại', {
          description: result.error,
          icon: (
            <div className="w-11 h-11 bg-rose-50 rounded-[1.25rem] flex items-center justify-center border border-rose-100/30 shadow-sm shrink-0">
              <AlertCircle size={20} className="text-rose-500" />
            </div>
          ),
        });
      }
    } catch (error: any) {
      console.error('Error updating report:', error);
      toast.error('Lỗi hệ thống', {
        description: error.message || 'Phát hiện sự cố không xác định.',
        icon: (
          <div className="w-11 h-11 bg-rose-50 rounded-[1.25rem] flex items-center justify-center border border-rose-100/30 shadow-sm shrink-0">
            <AlertCircle size={20} className="text-rose-500" />
          </div>
        ),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Đang tải dữ liệu báo cáo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800">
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
                  Cập nhật Báo cáo
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {form.facilityName} - Năm {form.reportYear}
                </p>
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
                navigate('/facilities');
              } else {
                const tabs: TabType[] = scope3Enabled
                  ? [
                      'general',
                      'scope1',
                      'scope2',
                      'scope3',
                      'overview',
                      'output',
                    ]
                  : ['general', 'scope1', 'scope2', 'overview', 'output'];
                const currentIndex = tabs.indexOf(currentTab);
                if (currentIndex > 0) {
                  setCurrentTab(tabs[currentIndex - 1]);
                }
              }
            }}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white border border-slate-300 rounded-lg font-medium text-sm sm:text-base text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
          >
            {currentTab === 'general' ? 'Hủy bỏ' : 'Quay lại'}
          </button>

          <div className="flex gap-3">
            {currentTab !== 'output' && currentTab !== 'overview' && (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-emerald-600 text-white rounded-lg text-sm sm:text-base font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 transition-all"
              >
                Tiếp theo <ChevronRight size={18} />
              </button>
            )}

            {currentTab === 'overview' && (
              <button
                type="button"
                onClick={handleSave}
                className="px-4 sm:px-6 md:px-8 py-2.5 sm:py-3 bg-emerald-600 text-white rounded-lg text-sm sm:text-base font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 transition-all"
              >
                <Save size={18} /> Cập nhật Báo cáo
              </button>
            )}

            {currentTab === 'output' && (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-slate-600 text-white rounded-lg text-sm sm:text-base font-bold hover:bg-slate-700 shadow-lg flex items-center justify-center gap-2 transition-all"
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

export default EditReportPage;
