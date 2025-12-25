import React, { useState, useMemo, useEffect } from 'react';
import {
  useNavigate,
  useSearchParams,
  useParams,
  useLocation,
} from 'react-router-dom';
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
import {
  saveCompleteFacility,
  getEnabledCategories,
  updateCompleteReport,
} from '../../../services/facility.service';
import { api } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { emissionCategoryHelper } from '../../../services/emission-category-helper';
import { companyEmissionCategoryService } from '../../../services/company-emission-category.service';

const AddFacilityPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { reportId } = useParams<{ reportId?: string }>();
  const facilityId = searchParams.get('facilityId');
  const { user } = useAuth();

  // Check if this is onboarding flow
  const isOnboarding = location.pathname === '/onboarding/facility';

  const [isLoadingFacility, setIsLoadingFacility] = useState(false);
  const [isViewingOutput, setIsViewingOutput] = useState(false);
  const [enabledCategories, setEnabledCategories] = useState<string[]>([]);
  const [scope3Enabled, setScope3Enabled] = useState(true);

  // State variables for report tracking
  const [ghgReportId, setGhgReportId] = useState<string | undefined>(undefined);
  const [existingReportYears, setExistingReportYears] = useState<number[]>([]);

  // Storage Key

  // Storage Key
  const STORAGE_KEY = 'green_track_new_facility_data';

  // Helper to load initial state
  const loadInitialState = (key: string, defaultVal: any) => {
    // Only load from storage if creating NEW facility (no ID) and NOT editing a report
    if (facilityId || reportId) return defaultVal;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const storedValue = parsed[key];

        if (storedValue === undefined) return defaultVal;

        // If loading form, shallow merge with default to ensure new fields/arrays exist
        if (key === 'form' && typeof storedValue === 'object') {
          return { ...defaultVal, ...storedValue };
        }

        return storedValue;
      }
    } catch (e) {
      console.error('Error loading state from storage', e);
    }
    return defaultVal;
  };

  const [currentTab, setCurrentTab] = useState<TabType>(() =>
    loadInitialState('currentTab', 'general'),
  );

  const [completedTabs, setCompletedTabs] = useState<Set<TabType>>(() => {
    const saved = loadInitialState('completedTabs', []);
    return new Set(saved);
  });

  // Validation & Address State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const hasInteracted = React.useRef(false); // Track user interaction for autosave

  // --- INITIAL STATE ---
  const [form, setForm] = useState<FacilityFormData>(() => {
    const defaultForm: FacilityFormData = {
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
      repCccd: '',
      repPhone: '',
      repEmail: '',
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
    };

    return loadInitialState('form', defaultForm);
  });

  // --- PERSIST STATE TO LOCAL STORAGE ---
  useEffect(() => {
    // Only persist if creating NEW facility (no ID) and NOT editing a report
    if (!facilityId && !reportId) {
      const dataToSave = {
        form,
        currentTab,
        completedTabs: Array.from(completedTabs),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }
  }, [form, currentTab, completedTabs, facilityId, reportId]);

  // --- FETCH PROVINCES & HANDLE ADDRESS ---
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        // Use external API for 2025 administrative data
        const response = await fetch(
          'https://provinces.open-api.vn/api/?depth=2',
        );
        const data = await response.json();
        setProvinces(data);
      } catch (error) {
        console.error('Error fetching provinces:', error);
        // Fallback to internal API if external fails
        try {
          const { data } = await api.get('/locations/provinces');
          setProvinces(data);
        } catch (innerError) {
          console.error('Error fetching internal provinces:', innerError);
        }
      }
    };
    fetchProvinces();
  }, []);

  // Update Districts when Province changes (if form.provinceCode exists)
  useEffect(() => {
    if (form.provinceCode) {
      const provinceCode = Number(form.provinceCode);
      const selectedProvince = provinces.find(
        (p) => p.code === provinceCode || p.code == form.provinceCode,
      );

      if (selectedProvince && selectedProvince.districts) {
        setDistricts(selectedProvince.districts);
      } else {
        setDistricts([]);
      }
    } else {
      setDistricts([]);
    }
  }, [form.provinceCode, provinces]);

  // --- FETCH FACILITY DATA WHEN facilityId IS PROVIDED ---
  // --- FETCH DATA (Facility or Company Defaults) ---
  useEffect(() => {
    const loadData = async () => {
      // If we have neither facilityId nor companyId, we can't do much about categories
      if (!facilityId && !user?.companyId) return;

      setIsLoadingFacility(true);
      try {
        if (facilityId) {
          // --- EXISTING FACILITY FLOW ---
          // Load enabled categories
          const categories = await getEnabledCategories(facilityId);
          setEnabledCategories(categories);

          // Check if Scope 3 is enabled
          if (user?.companyId) {
            const isEnabled = await emissionCategoryHelper.isScope3Enabled(
              parseInt(user.companyId),
            );
            setScope3Enabled(isEnabled);
          }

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
            provinceCode: facilityData.provinceCode || '',
            districtCode: facilityData.districtCode || '',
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
            repTitle:
              facilityData.legalRepresentatives?.[0]?.positionTitle || '',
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
          }));

          console.log('✅ Loaded facility data for new report:', facilityData);
          console.log('📅 Existing report years:', reportYears);
        } else if (user?.companyId) {
          // --- NEW FACILITY FLOW ---
          // Load company-wide enabled categories
          const companyId = parseInt(user.companyId);
          console.log(`🏢 Loading default categories for company ${companyId}`);

          const categories =
            await companyEmissionCategoryService.getCompanyCategories(
              companyId,
            );

          const enabledCodes = categories
            .filter((c) => c.isEnabled && c.categoryCode)
            .map((c) => c.categoryCode as string);

          setEnabledCategories(enabledCodes);

          const scope3 = categories.find(
            (c) => c.scope === 'SCOPE3' && !c.categoryCode,
          );
          const isScope3Enabled = scope3?.isEnabled ?? true;
          setScope3Enabled(isScope3Enabled);

          // Manually add S3_INDIRECT to enabled categories if Scope 3 is enabled
          // This is required because Scope3Tab checks for this specific code
          if (isScope3Enabled) {
            enabledCodes.push('S3_INDIRECT');
          }

          setEnabledCategories(enabledCodes);
        }
      } catch (error) {
        console.error('❌ Error loading data:', error);
        alert('Lỗi khi tải thông tin');
      } finally {
        setIsLoadingFacility(false);
      }
    };

    loadData();
  }, [facilityId, user?.companyId]);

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
        setForm((prev) => ({
          ...prev,
          selectedFacilityId: data.facilityId,
          reportYear: data.reportYear,
          reportPeriodStart: data.periodStart
            ? data.periodStart.split('T')[0]
            : `${new Date().getFullYear()}-01-01`,
          reportPeriodEnd: data.periodEnd
            ? data.periodEnd.split('T')[0]
            : `${new Date().getFullYear()}-12-31`,
          reportControlMethod: data.controlMethod || 'control',
          reportDescription: data.description || '',
          facilityName: data.facility?.name || '',
          capacity: data.facility?.capacity || '',
          address: data.facility?.address || '',
          businessLicense: data.facility?.businessLicense || '',
          repName: data.facility?.legalRepresentatives?.[0]?.fullName || '',
          repDob: data.facility?.legalRepresentatives?.[0]?.dateOfBirth
            ? new Date(data.facility.legalRepresentatives[0].dateOfBirth)
                .toISOString()
                .split('T')[0]
            : '',
          repNationality:
            data.facility?.legalRepresentatives?.[0]?.nationality || 'Việt Nam',
          repTitle:
            data.facility?.legalRepresentatives?.[0]?.positionTitle || '',
          repContactAddress:
            data.facility?.legalRepresentatives?.[0]?.contactAddress || '',
          machineList:
            data.facility?.equipments?.map((eq: any) => ({
              equipmentName: eq.equipmentName || '',
              brand: eq.brand || '',
              capacity: eq.capacity || '',
              fuelType: eq.fuelType || '',
              quantity: eq.quantity?.toString() || '1',
              notes: eq.notes || '',
            })) || [],
          productionProcesses: data.facility?.productionProcess
            ? [
                {
                  id: data.facility.productionProcess.id?.toString(),
                  image: null,
                  imageUrl: data.facility.productionProcess.processImageUrl,
                  description:
                    data.facility.productionProcess.description || '',
                },
              ]
            : [],
          wastewaterProcesses: data.facility?.wastewaterTreatmentProcess
            ? [
                {
                  id: data.facility.wastewaterTreatmentProcess.id?.toString(),
                  treatmentType:
                    data.facility.wastewaterTreatmentProcess.treatmentType ||
                    'WASTEWATER',
                  hasTreatment:
                    data.facility.wastewaterTreatmentProcess.hasTreatment,
                  image: null,
                  imageUrl:
                    data.facility.wastewaterTreatmentProcess.processImageUrl,
                  description:
                    data.facility.wastewaterTreatmentProcess.description || '',
                },
              ]
            : [],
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
          designCapacity: data.reportScale?.designCapacity?.toString() || '',
          initialCapital: data.reportScale?.initialCapital?.toString() || '',
          orgChartImage: null,
          orgChartImageUrl: data.reportScale?.orgChartImageUrl,
          productOutputs:
            data.reportScale?.productOutputs?.map((p: any) => ({
              id: p.id?.toString(),
              productName: p.productName || '',
              unit: p.unit || '',
              quantity: p.quantity?.toString() || '',
              notes: p.notes || '',
            })) || [],
          carbonSinks:
            data.reportScale?.carbonSinks?.map((c: any) => ({
              id: c.id?.toString(),
              sinkType: c.sinkType || '',
              area: c.area?.toString() || '',
              description: c.description || '',
              sequestrationRate: c.sequestrationRate?.toString() || '',
            })) || [],
          boundaryEast: data.reportScale?.boundaryEast || '',
          boundaryWest: data.reportScale?.boundaryWest || '',
          boundarySouth: data.reportScale?.boundarySouth || '',
          boundaryNorth: data.reportScale?.boundaryNorth || '',
          infrastructureList: data.reportScale?.infrastructure?.map(
            (inf: any) => ({
              name: inf.name || '',
              area: inf.area?.toString() || '',
            }),
          ) || [{ name: 'Nhà xưởng', area: '' }],
          fixedCombustion:
            data.scope1?.fixedCombustion?.map((fc: any) => ({
              id: fc.id?.toString(),
              fuelType: fc.fuelType || '',
              fuelUnit: fc.fuelUnit || '',
              emissionFactor: fc.emissionFactor?.toString() || '',
              dataSource: fc.dataSource || '',
              monthlyData:
                fc.monthlyData?.map((md: any) => ({
                  month: md.month,
                  consumption: md.consumption?.toString() || '',
                })) || [],
            })) || [],
          mobileCombustion:
            data.scope1?.mobileCombustion?.map((mc: any) => ({
              id: mc.id?.toString(),
              vehicleType: mc.vehicleType || '',
              fuelType: mc.fuelType || '',
              fuelUnit: mc.fuelUnit || '',
              emissionFactor: mc.emissionFactor?.toString() || '',
              dataSource: mc.dataSource || '',
              monthlyData:
                mc.monthlyData?.map((md: any) => ({
                  month: md.month,
                  consumption: md.consumption?.toString() || '',
                })) || [],
            })) || [],
          fugitiveEmissions:
            data.scope1?.fugitiveEmissions?.map((fe: any) => ({
              id: fe.id?.toString(),
              refrigerantType: fe.refrigerantType || '',
              emissionFactor: fe.emissionFactor?.toString() || '',
              dataSource: fe.dataSource || '',
              monthlyData:
                fe.monthlyData?.map((md: any) => ({
                  month: md.month,
                  consumption: md.consumption?.toString() || '',
                })) || [],
            })) || [],
          wastewater:
            data.scope1?.wastewater?.map((ww: any) => ({
              month: ww.month,
              val1: ww.bod?.toString() || '',
              val2: ww.cod?.toString() || '',
            })) ||
            Array.from({ length: 12 }, (_, i) => ({
              month: i + 1,
              val1: '',
              val2: '',
            })),
          electricity:
            data.scope2?.electricity?.map((el: any) => ({
              month: el.month,
              val1: el.consumption?.toString() || '',
              val2: el.emissionFactor?.toString() || '',
              dataSource: el.dataSource || 'Hóa đơn điện lực',
            })) ||
            Array.from({ length: 12 }, (_, i) => ({
              month: i + 1,
              val1: '',
              val2: '',
              dataSource: 'Hóa đơn điện lực',
            })),
          scope3Emissions:
            data.scope3?.indirectEmissions?.map((s3: any) => ({
              id: s3.id?.toString(),
              category: s3.category || '',
              description: s3.description || '',
              emissionValue: s3.emissionValue?.toString() || '',
              unit: s3.unit || '',
              dataSource: s3.dataSource || '',
            })) || [],
        }));

        // Set all tabs as completed and go to output
        setCompletedTabs(
          new Set([
            'general',
            'scope1',
            'scope2',
            'scope3',
            'overview',
            'output',
          ]),
        );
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

  // --- AUTOSAVE EFFECT ---
  useEffect(() => {
    // Only autosave if:
    // 1. We are editing an existing report (reportId exists)
    // 2. The facility data has finished loading (!isLoadingFacility)
    // 3. The user has actually interacted with the form (hasInteracted.current)
    if (
      !reportId ||
      !form.selectedFacilityId ||
      isLoadingFacility ||
      !hasInteracted.current
    ) {
      return;
    }

    const timer = setTimeout(async () => {
      console.log('💾 Autosaving changes...');
      const result = await updateCompleteReport(
        reportId,
        form.selectedFacilityId!,
        form,
      );
      if (result.success) {
        console.log('✅ Autosave successful');
        // Optional: show a small indicator or keep silent
      } else {
        console.error('❌ Autosave failed:', result.error);
      }
    }, 1500); // Debounce 1.5 seconds

    return () => clearTimeout(timer);
  }, [form, reportId, isLoadingFacility]);

  // --- HANDLERS ---
  const handleChange = (field: keyof FacilityFormData, value: any) => {
    hasInteracted.current = true;
    setForm((prev) => ({ ...prev, [field]: value }));

    // Immediate validation logic for strictly positive numbers
    if (
      ['landArea', 'designCapacity', 'initialCapital', 'workerCount'].includes(
        field,
      )
    ) {
      const numVal = parseFloat(value);
      if (value && numVal <= 0) {
        setErrors((prev) => ({ ...prev, [field]: 'Giá trị phải lớn hơn 0' }));
        return;
      }
    }

    // Immediate validation for non-negative numbers
    if (
      [
        'capacity',
        'workHoursPerShift',
        'shiftsPerDay',
        'workingDaysPerMonth',
      ].includes(field)
    ) {
      const numVal = parseFloat(value);
      if (value && numVal < 0) {
        setErrors((prev) => ({ ...prev, [field]: 'Giá trị không được âm' }));
        return;
      }
    }

    // Specific logic for Work Hours
    if (field === 'workHoursPerShift') {
      const numVal = parseFloat(value);
      if (value && numVal > 24) {
        setErrors((prev) => ({ ...prev, [field]: 'Không được quá 24 giờ' }));
        return;
      }
    }

    // Specific logic for Working Days
    if (field === 'workingDaysPerMonth') {
      const numVal = parseFloat(value);
      if (value && numVal > 31) {
        setErrors((prev) => ({ ...prev, [field]: 'Không được quá 31 ngày' }));
        return;
      }
    }

    // Immediate validation for Date of Birth
    if (field === 'repDob' && value) {
      const dob = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();

      // Basic sanity check for year length to avoid "19777" visual bugs if not caught by Date
      const year = dob.getFullYear();

      if (year > today.getFullYear() + 100) {
        // Catch obviously wrong years early
        setErrors((prev) => ({ ...prev, [field]: 'Năm sinh không hợp lệ' }));
        return;
      }

      if (dob > today) {
        setErrors((prev) => ({
          ...prev,
          [field]: 'Ngày sinh không được ở tương lai',
        }));
        return;
      } else if (age < 18 || (age === 18 && monthDiff < 0)) {
        setErrors((prev) => ({
          ...prev,
          [field]: 'Người đại diện phải đủ 18 tuổi',
        }));
        return;
      } else if (age > 100) {
        setErrors((prev) => ({
          ...prev,
          [field]: 'Ngày sinh không hợp lệ (trên 100 tuổi)',
        }));
        return;
      }
    }

    // Clear error for this field if it exists (but ONLY if no new error detected)
    // We already returned if error was found above, so here it is safe to clear
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleDeepChange = (
    list: keyof FacilityFormData,
    index: number,
    field: string,
    value: any,
  ) => {
    hasInteracted.current = true;
    setForm((prev) => ({
      ...prev,
      [list]: (prev[list] as any[]).map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));

    // Immediate validation for list items
    const errorKey = `${list}.${index}.${field}`;
    const error = validateSingleField(errorKey, value);
    setErrors((prev) => {
      if (error) return { ...prev, [errorKey]: error };
      const newErrors = { ...prev };
      delete newErrors[errorKey];
      return newErrors;
    });
  };

  const addRow = (list: keyof FacilityFormData, template: any) => {
    hasInteracted.current = true;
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

  // --- VALIDATION ON BLUR ---
  // --- VALIDATION ON BLUR ---
  const validateSingleField = (field: string, value: any): string => {
    // Helper to get nested value if needed, but 'value' passed in should be the direct value.
    let error = '';

    // Check if it's a machineList field
    if (field.startsWith('machineList.')) {
      const parts = field.split('.'); // machineList.0.name
      const subField = parts[2]; // name, capacity, fuelType, quantity

      switch (subField) {
        case 'name':
          if (!value?.trim()) error = 'Vui lòng nhập tên thiết bị';
          break;
        case 'capacity':
          if (!value?.toString().trim()) error = 'Vui lòng nhập công suất';
          else if (parseFloat(value) <= 0) error = 'Công suất phải > 0';
          break;
        case 'fuelType':
          if (!value?.trim()) error = 'Vui lòng chọn loại nhiên liệu';
          break;
        case 'quantity':
          if (!value?.toString().trim()) error = 'Nhập số lượng';
          else if (!Number.isInteger(Number(value)) || Number(value) <= 0)
            error = 'SL phải là số nguyên > 0';
          break;
      }
      return error;
    }

    // Check if it's an infrastructureList field
    if (field.startsWith('infrastructureList.')) {
      const parts = field.split('.'); // infrastructureList.0.name
      const subField = parts[2]; // name, area

      switch (subField) {
        case 'name':
          if (!value?.trim()) error = 'Vui lòng nhập tên hạng mục';
          break;
        case 'area':
          if (!value?.toString().trim()) error = 'Vui lòng nhập diện tích';
          else if (parseFloat(value) <= 0) error = 'Diện tích phải > 0';
          break;
      }
      return error;
    }

    // Check if it's a productOutputs field
    if (field.startsWith('productOutputs.')) {
      const parts = field.split('.'); // productOutputs.0.productName
      const subField = parts[2]; // productName, unit, outputAmount

      switch (subField) {
        case 'productName':
          if (!value?.trim()) error = 'Vui lòng nhập tên sản phẩm';
          break;
        case 'unit':
          if (!value?.trim()) error = 'Vui lòng nhập đơn vị tính';
          break;
        case 'outputAmount':
          if (!value?.toString().trim()) error = 'Vui lòng nhập sản lượng';
          else if (parseFloat(value) <= 0) error = 'Sản lượng phải > 0';
          break;
      }
    }
    return error;

    // Check if it's a fixedCombustion field
    if (field.startsWith('fixedCombustion.')) {
      const parts = field.split('.');
      const subField = parts[2]; // fuelType, activityData, dataSource
      switch (subField) {
        case 'fuelType':
          if (!value?.trim()) error = 'Vui lòng chọn nhiên liệu';
          break;
        case 'activityData':
          if (!value?.toString().trim()) error = 'Vui lòng nhập SL hoạt động';
          else if (isNaN(parseFloat(value))) error = 'Vui lòng nhập số hợp lệ';
          else if (parseFloat(value) <= 0) error = 'SL phải > 0';
          break;
        case 'dataSource':
          if (!value?.trim()) error = 'Vui lòng chọn nguồn dữ liệu';
          break;
      }
      return error;
    }

    // Check if it's a mobileCombustion field
    if (field.startsWith('mobileCombustion.')) {
      const parts = field.split('.');
      const subField = parts[2];
      switch (subField) {
        case 'fuelType':
          if (!value?.trim()) error = 'Vui lòng chọn nhiên liệu';
          break;
        case 'activityData':
          if (!value?.toString().trim()) error = 'Vui lòng nhập SL hoạt động';
          else if (isNaN(parseFloat(value))) error = 'Vui lòng nhập số hợp lệ';
          else if (parseFloat(value) <= 0) error = 'SL phải > 0';
          break;
        case 'dataSource':
          if (!value?.trim()) error = 'Vui lòng chọn nguồn dữ liệu';
          break;
      }
      return error;
    }

    // Check if it's a fugitiveEmissions field
    if (field.startsWith('fugitiveEmissions.')) {
      const parts = field.split('.');
      const subField = parts[2]; // sourceName, refrigerant, topUpAmount, quantity, dataSource
      switch (subField) {
        case 'sourceName':
          if (!value?.trim()) error = 'Vui lòng nhập nguồn phát tán';
          break;
        case 'refrigerant':
          if (!value?.trim()) error = 'Vui lòng chọn môi chất';
          break;
        case 'topUpAmount':
          if (!value?.toString().trim()) error = 'Vui lòng nhập lượng nạp';
          else if (isNaN(parseFloat(value))) error = 'Vui lòng nhập số hợp lệ';
          else if (parseFloat(value) < 0) error = 'Lượng nạp không được âm';
          break;
        case 'quantity':
          if (!value?.toString().trim()) error = 'Nhập số lượng';
          else if (
            isNaN(Number(value)) ||
            !Number.isInteger(Number(value)) ||
            Number(value) <= 0
          )
            error = 'SL phải là số nguyên > 0';
          break;
        case 'dataSource':
          if (!value?.trim()) error = 'Vui lòng chọn nguồn dữ liệu';
          break;
      }
      return error;
    }

    // Check if it's a wastewater field
    if (field.startsWith('wastewater.')) {
      const parts = field.split('.'); // wastewater.0.val1
      const subField = parts[2]; // val1, val2, dataSource
      switch (subField) {
        case 'val1': // Số ngày làm việc
          if (!value?.toString().trim()) error = 'Nhập số ngày';
          else if (parseFloat(value) < 0 || parseFloat(value) > 31)
            error = '0-31 ngày';
          break;
        case 'val2': // Số lượng nhân viên
          if (!value?.toString().trim()) error = 'Nhập SL nhân viên';
          else if (!Number.isInteger(Number(value)) || Number(value) < 0)
            error = 'SL không âm';
          break;
        case 'dataSource':
          if (!value?.trim()) error = 'Vui lòng chọn nguồn';
          break;
      }
      return error;
    }

    // Check if it's an emissionSources field
    if (field.startsWith('emissionSources.')) {
      const parts = field.split('.'); // emissionSources.0.scope
      const subField = parts[2]; // scope, category, source, activity, ghg

      switch (subField) {
        case 'scope':
          if (!value?.trim()) error = 'Vui lòng chọn phạm vi';
          break;
        case 'category':
          if (!value?.trim()) error = 'Vui lòng chọn nguồn phát thải';
          break;
        case 'source':
          if (
            value === undefined ||
            value === null ||
            value?.toString().trim() === ''
          )
            error = 'Vui lòng nhập/chọn loại nhiên liệu';
          break;
        case 'activity':
          if (!value?.trim()) error = 'Vui lòng nhập hoạt động/thiết bị';
          break;
        case 'ghg':
          if (!value?.trim()) error = 'Vui lòng chọn GHG';
          break;
      }
      return error;
    }
    // let error = ''; // REMOVED DUPLICATE

    // Regex for special characters (allow basic punctuation like - . , for addresses, but restrict for names)
    // For names: Block most symbols. Allow letters, numbers, spaces.
    const hasSpecialChars = (str: string) => {
      return /[!@#$%^&*()_+\=\[\]{};':"\\|<>\/?]+/.test(str);
    };

    switch (field) {
      case 'facilityName':
        if (!value?.trim()) error = 'Vui lòng nhập tên cơ sở';
        else if (hasSpecialChars(value))
          error = 'Tên cơ sở không được chứa ký tự đặc biệt';
        break;
      case 'capacity':
        if (!value?.toString().trim()) error = 'Vui lòng nhập công suất';
        else if (!/^\d+(\.\d+)?$/.test(value.toString().trim()))
          error =
            'Vui lòng chỉ nhập số dương hợp lệ (không chứa ký tự đặc biệt)';
        else if (parseFloat(value) <= 0) error = 'Công suất phải lớn hơn 0';
        break;
      case 'provinceCode':
        if (!value) error = 'Vui lòng chọn Tỉnh/Thành phố';
        break;
      case 'districtCode':
        if (!value) error = 'Vui lòng chọn Quận/Huyện';
        break;
      case 'address':
        if (!value?.trim()) error = 'Vui lòng nhập địa chỉ chi tiết';
        break;
      case 'businessLicense':
        if (!value?.trim()) error = 'Vui lòng nhập giấy phép kinh doanh';
        else if (value.length < 10)
          error = 'Mã số thuế/GPKD không hợp lệ (tối thiểu 10 ký tự)';
        break;
      case 'repName':
        if (!value?.trim()) error = 'Vui lòng nhập tên người đại diện';
        else if (/[!@#$%^&*()_+\=\[\]{};':"\\|,.<>\/?0-9]/.test(value))
          error = 'Tên người đại diện không được chứa số hoặc ký tự đặc biệt';
        break;
      case 'repDob':
        if (!value) error = 'Vui lòng nhập ngày sinh';
        else {
          const dob = new Date(value);
          const today = new Date();
          const age = today.getFullYear() - dob.getFullYear();
          const monthDiff = today.getMonth() - dob.getMonth();
          if (dob > today) error = 'Ngày sinh không được ở tương lai';
          else if (age < 18 || (age === 18 && monthDiff < 0))
            error = 'Người đại diện phải đủ 18 tuổi';
          else if (age > 100) error = 'Ngày sinh không hợp lệ (trên 100 tuổi)';
        }
        break;
      case 'repNationality':
        if (!value?.trim()) error = 'Vui lòng nhập quốc tịch';
        break;
      // case 'repCccd': REMOVED
      case 'repPhone':
        if (!value?.trim()) error = 'Vui lòng nhập số điện thoại';
        else if (!/(84|0[3-9])+([0-9]{8})\b/.test(value))
          error = 'Số điện thoại không hợp lệ (VD: 0912345678)';
        break;
      // case 'repEmail': REMOVED
      case 'repTitle':
        if (!value?.trim()) error = 'Vui lòng nhập chức danh';
        else if (/[!@#$%^&*()+\=\[\]{};':"\\|<>\/?]/.test(value))
          error = 'Chức danh không được chứa ký tự đặc biệt';
        break;
      case 'repContactAddress':
        if (!value?.trim()) error = 'Vui lòng nhập địa chỉ liên hệ';
        break;
      case 'reportPeriodStart':
        if (!value) error = 'Vui lòng chọn ngày bắt đầu';
        else if (
          form.reportYear &&
          new Date(value).getFullYear() !== form.reportYear
        )
          error = `Ngày bắt đầu phải thuộc năm ${form.reportYear}`;
        break;
      case 'reportPeriodEnd':
        if (!value) error = 'Vui lòng chọn ngày kết thúc';
        else if (
          form.reportYear &&
          new Date(value).getFullYear() !== form.reportYear
        )
          error = `Ngày kết thúc phải thuộc năm ${form.reportYear}`;
        else if (
          form.reportPeriodStart &&
          new Date(value) < new Date(form.reportPeriodStart)
        )
          error = 'Ngày kết thúc phải sau ngày bắt đầu';
        break;
      case 'boundaryEast':
        if (!value?.trim()) error = 'Vui lòng nhập ranh giới phía Đông';
        else if (hasSpecialChars(value))
          error = 'Không được chứa ký tự đặc biệt';
        break;
      case 'boundaryWest':
        if (!value?.trim()) error = 'Vui lòng nhập ranh giới phía Tây';
        else if (hasSpecialChars(value))
          error = 'Không được chứa ký tự đặc biệt';
        break;
      case 'boundarySouth':
        if (!value?.trim()) error = 'Vui lòng nhập ranh giới phía Nam';
        else if (hasSpecialChars(value))
          error = 'Không được chứa ký tự đặc biệt';
        break;
      case 'boundaryNorth':
        if (!value?.trim()) error = 'Vui lòng nhập ranh giới phía Bắc';
        else if (hasSpecialChars(value))
          error = 'Không được chứa ký tự đặc biệt';
        break;
      case 'landArea':
        if (!value?.toString().trim()) error = 'Vui lòng nhập diện tích';
        else if (parseFloat(value) <= 0) error = 'Diện tích phải lớn hơn 0';
        break;
      case 'designCapacity':
        if (!value?.toString().trim())
          error = 'Vui lòng nhập công suất thiết kế';
        else if (parseFloat(value) <= 0) error = 'CS thiết kế phải lớn hơn 0';
        break;
      case 'initialCapital':
        if (!value?.toString().trim()) error = 'Vui lòng nhập vốn điều lệ';
        else if (parseFloat(value) <= 0) error = 'Vốn điều lệ phải lớn hơn 0';
        break;
      case 'workerCount':
        if (!value?.toString().trim())
          error = 'Vui lòng nhập số lượng lao động';
        else if (!Number.isInteger(Number(value)) || Number(value) <= 0)
          error = 'Số lượng lao động phải là số nguyên dương';
        break;
      case 'projectLocation':
        if (!value?.trim()) error = 'Vui lòng nhập vị trí dự án';
        break;
      case 'workHoursPerShift':
        if (!value?.toString().trim()) error = 'Vui lòng nhập số giờ/ca';
        else if (parseFloat(value) <= 0 || parseFloat(value) > 24)
          error = 'Số giờ/ca phải từ 0 đến 24';
        break;
      case 'shiftsPerDay':
        if (!value?.toString().trim()) error = 'Vui lòng nhập số ca/ngày';
        else if (parseFloat(value) <= 0) error = 'Số ca/ngày phải lớn hơn 0';
        else if (parseFloat(value) > 10)
          error = 'Số ca/ngày không hợp lý (>10)';
        break;
      case 'workingDaysPerMonth':
        if (!value?.toString().trim())
          error = 'Vui lòng nhập số ngày hoạt động/tháng';
        else if (parseFloat(value) <= 0 || parseFloat(value) > 31)
          error = 'Số ngày/tháng phải từ 1 đến 31';
        break;
    }
    return error;
  };

  const handleBlur = (field: string) => {
    // For nested fields, we need to extract the value correctly from 'form' if it's not a top-level key
    let value = form[field as keyof FacilityFormData];

    if (field.startsWith('machineList.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.machineList[idx] as any)?.[key];
      }
    } else if (field.startsWith('infrastructureList.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.infrastructureList[idx] as any)?.[key];
      }
    } else if (field.startsWith('productOutputs.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.productOutputs[idx] as any)?.[key];
      }
    } else if (field.startsWith('emissionSources.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.emissionSources[idx] as any)?.[key];
      }
    } else if (field.startsWith('fixedCombustion.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.fixedCombustion[idx] as any)?.[key];
      }
    } else if (field.startsWith('mobileCombustion.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.mobileCombustion[idx] as any)?.[key];
      }
    } else if (field.startsWith('fugitiveEmissions.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.fugitiveEmissions[idx] as any)?.[key];
      }
    } else if (field.startsWith('wastewater.')) {
      const parts = field.split('.');
      if (parts.length === 3) {
        const idx = parseInt(parts[1], 10);
        const key = parts[2];
        value = (form.wastewater[idx] as any)?.[key];
      }
    } else if (field === 'wastewaterDataSource') {
      value = form.wastewater[0]?.dataSource || '';
    }

    const error = validateSingleField(field, value);
    setErrors((prev) => {
      if (error) return { ...prev, [field]: error };
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  // --- VALIDATION ---
  const validateTab = (tab: TabType): boolean => {
    switch (tab) {
      case 'general': {
        const newErrors: Record<string, string> = {};

        // Validate year not duplicate
        if (facilityId && existingReportYears.includes(form.reportYear)) {
          alert(
            `❌ Năm báo cáo ${form.reportYear} đã tồn tại cho cơ sở này. Vui lòng chọn năm khác.`,
          );
          return false;
        }

        if (!form.reportPeriodStart)
          newErrors.reportPeriodStart = 'Vui lòng chọn ngày bắt đầu';
        if (!form.reportPeriodEnd)
          newErrors.reportPeriodEnd = 'Vui lòng chọn ngày kết thúc';

        if (form.reportPeriodStart && form.reportPeriodEnd) {
          const start = new Date(form.reportPeriodStart);
          const end = new Date(form.reportPeriodEnd);

          if (start > end) {
            newErrors.reportPeriodEnd = 'Ngày kết thúc phải sau ngày bắt đầu';
          }

          if (start.getFullYear() !== form.reportYear) {
            newErrors.reportPeriodStart = `Ngày bắt đầu phải thuộc năm ${form.reportYear}`;
          }
          if (end.getFullYear() !== form.reportYear) {
            newErrors.reportPeriodEnd = `Ngày kết thúc phải thuộc năm ${form.reportYear}`;
          }
        }

        if (!form.facilityName?.trim())
          newErrors.facilityName = 'Vui lòng nhập tên cơ sở';
        if (!form.provinceCode)
          newErrors.provinceCode = 'Vui lòng chọn Tỉnh/Thành phố';
        if (!form.districtCode)
          newErrors.districtCode = 'Vui lòng chọn Quận/Huyện';
        // if (!form.address?.trim()) newErrors.address = "Vui lòng nhập địa chỉ chi tiết"; // Address might be auto-composed now
        if (!form.businessLicense?.trim()) {
          newErrors.businessLicense = 'Vui lòng nhập giấy phép kinh doanh';
        } else if (form.businessLicense.length < 10) {
          newErrors.businessLicense =
            'Mã số thuế/GPKD không hợp lệ (tối thiểu 10 ký tự)';
        }
        if (!form.capacity?.toString().trim()) {
          newErrors.capacity = 'Vui lòng nhập công suất';
        } else if (parseFloat(form.capacity.toString()) <= 0) {
          newErrors.capacity = 'Công suất phải lớn hơn 0';
        }

        // Rep Info
        if (!form.repName?.trim())
          newErrors.repName = 'Vui lòng nhập tên người đại diện';
        if (!form.repDob?.trim()) {
          newErrors.repDob = 'Vui lòng nhập ngày sinh';
        } else {
          const dob = new Date(form.repDob);
          const today = new Date();
          const age = today.getFullYear() - dob.getFullYear();
          const monthDiff = today.getMonth() - dob.getMonth();

          if (dob > today) {
            newErrors.repDob = 'Ngày sinh không được ở tương lai';
          } else if (age < 18 || (age === 18 && monthDiff < 0)) {
            newErrors.repDob = 'Người đại diện phải đủ 18 tuổi';
          } else if (age > 100) {
            newErrors.repDob = 'Ngày sinh không hợp lệ (trên 100 tuổi)';
          }
        }
        if (!form.repTitle?.trim())
          newErrors.repTitle = 'Vui lòng nhập chức danh';
        if (!form.repContactAddress?.trim())
          newErrors.repContactAddress = 'Vui lòng nhập địa chỉ liên hệ';

        if (!form.repPhone?.trim()) {
          newErrors.repPhone = 'Vui lòng nhập số điện thoại';
        } else if (!/(84|0[3-9])+([0-9]{8})\b/.test(form.repPhone)) {
          newErrors.repPhone = 'Số điện thoại không hợp lệ (VD: 0912345678)';
        }

        /* REMOVED Email Validation */

        /* REMOVED CCCD Validation */

        // Boundary
        if (!form.boundaryEast?.trim())
          newErrors.boundaryEast = 'Vui lòng nhập ranh giới phía Đông';
        if (!form.boundaryWest?.trim())
          newErrors.boundaryWest = 'Vui lòng nhập ranh giới phía Tây';
        if (!form.boundarySouth?.trim())
          newErrors.boundarySouth = 'Vui lòng nhập ranh giới phía Nam';
        if (!form.boundaryNorth?.trim())
          newErrors.boundaryNorth = 'Vui lòng nhập ranh giới phía Bắc';

        // Scale
        if (!form.landArea?.toString().trim()) {
          newErrors.landArea = 'Vui lòng nhập diện tích';
        } else if (parseFloat(form.landArea.toString()) <= 0) {
          newErrors.landArea = 'Diện tích phải lớn hơn 0';
        }

        if (!form.designCapacity?.toString().trim()) {
          newErrors.designCapacity = 'Vui lòng nhập công suất thiết kế';
        } else if (parseFloat(form.designCapacity.toString()) <= 0) {
          newErrors.designCapacity = 'Công suất phải lớn hơn 0';
        }

        if (!form.workerCount?.toString().trim()) {
          newErrors.workerCount = 'Vui lòng nhập số lượng lao động';
        } else if (parseInt(form.workerCount.toString()) <= 0) {
          newErrors.workerCount = 'Số lượng lao động phải lớn hơn 0';
        }

        if (!form.workHoursPerShift?.toString().trim()) {
          newErrors.workHoursPerShift = 'Vui lòng nhập giờ làm việc';
        } else {
          const hours = parseFloat(form.workHoursPerShift.toString());
          if (hours <= 0 || hours > 24) {
            newErrors.workHoursPerShift = 'Giờ làm việc/ca không hợp lệ (0-24)';
          }
        }

        if (!form.shiftsPerDay?.toString().trim()) {
          newErrors.shiftsPerDay = 'Vui lòng nhập số ca';
        } else {
          const shifts = parseFloat(form.shiftsPerDay.toString());
          if (shifts <= 0 || shifts > 5) {
            newErrors.shiftsPerDay = 'Số ca/ngày không hợp lệ';
          }
        }

        if (!form.workingDaysPerMonth?.toString().trim()) {
          newErrors.workingDaysPerMonth = 'Vui lòng nhập số ngày hoạt động';
        } else {
          const days = parseFloat(form.workingDaysPerMonth.toString());
          if (days <= 0 || days > 31) {
            newErrors.workingDaysPerMonth =
              'Số ngày hoạt động/tháng không hợp lệ (0-31)';
          }
        }

        if (!form.initialCapital?.toString().trim()) {
          newErrors.initialCapital = 'Vui lòng nhập tổng vốn điều lệ';
        } else if (parseFloat(form.initialCapital.toString()) <= 0) {
          newErrors.initialCapital = 'Tổng vốn điều lệ phải lớn hơn 0';
        }

        if (!form.projectLocation?.trim()) {
          newErrors.projectLocation = 'Vui lòng nhập vị trí thực hiện dự án';
        }

        if (form.machineList.length === 0) {
          alert('❌ Vui lòng thêm ít nhất một thiết bị');
          return false;
        }

        if (!form.orgChartImage && !form.orgChartImageUrl) {
          newErrors.orgChartImage = 'Vui lòng tải lên sơ sơ đồ tổ chức';
        }

        if (form.productionProcesses.length === 0) {
          alert('❌ Vui lòng thêm ít nhất một quy trình sản xuất');
          return false;
        }

        // Validate Machine List items
        for (let i = 0; i < form.machineList.length; i++) {
          const machine = form.machineList[i];
          if (!machine.name?.trim())
            newErrors[`machineList.${i}.name`] = 'Vui lòng nhập tên thiết bị';
          if (!machine.capacity?.toString().trim())
            newErrors[`machineList.${i}.capacity`] = 'Vui lòng nhập công suất';
          if (!machine.quantity?.toString().trim())
            newErrors[`machineList.${i}.quantity`] = 'Vui lòng nhập số lượng';
        }

        // Validate Production Processes
        for (let i = 0; i < form.productionProcesses.length; i++) {
          const process = form.productionProcesses[i];
          if (!process.description?.trim())
            newErrors[`productionProcesses.${i}.description`] =
              'Vui lòng nhập thuyết minh quy trình';
          if (!process.image && !process.imageUrl)
            newErrors[`productionProcesses.${i}.image`] =
              'Vui lòng tải lên sơ đồ quy trình';
        }

        if (form.wastewaterProcesses.length === 0) {
          alert('❌ Vui lòng thêm ít nhất một quy trình xử lý nước thải');
          return false;
        }

        // Validate Wastewater Processes
        for (let i = 0; i < form.wastewaterProcesses.length; i++) {
          const process = form.wastewaterProcesses[i];
          if (!process.description?.trim())
            newErrors[`wastewaterProcesses.${i}.description`] =
              'Vui lòng nhập thuyết minh';
          if (!process.image && !process.imageUrl)
            newErrors[`wastewaterProcesses.${i}.image`] =
              'Vui lòng tải lên sơ đồ quy trình';
          if (
            process.treatmentType === 'OTHER' &&
            !process.customTreatmentType?.trim()
          ) {
            newErrors[`wastewaterProcesses.${i}.customTreatmentType`] =
              'Vui lòng nhập loại công trình';
          }
        }

        // Validate Infrastructure List
        for (let i = 0; i < form.infrastructureList.length; i++) {
          const item = form.infrastructureList[i];
          if (!item.name?.trim())
            newErrors[`infrastructureList.${i}.name`] =
              'Vui lòng nhập tên hạng mục';
          if (!item.area?.toString().trim())
            newErrors[`infrastructureList.${i}.area`] =
              'Vui lòng nhập diện tích';
        }

        if (form.productOutputs.length === 0) {
          alert('❌ Vui lòng thêm ít nhất một sản phẩm đầu ra');
          return false;
        }

        // Validate Product Outputs
        for (let i = 0; i < form.productOutputs.length; i++) {
          const item = form.productOutputs[i];
          if (!item.productName?.trim())
            newErrors[`productOutputs.${i}.productName`] =
              'Vui lòng nhập tên sản phẩm';

          if (!item.unit?.trim())
            newErrors[`productOutputs.${i}.unit`] = 'Vui lòng nhập đơn vị';

          if (!item.outputAmount?.toString().trim()) {
            newErrors[`productOutputs.${i}.outputAmount`] =
              'Vui lòng nhập sản lượng';
          } else if (parseFloat(item.outputAmount.toString()) <= 0) {
            newErrors[`productOutputs.${i}.outputAmount`] =
              'Sản lượng phải lớn hơn 0';
          }
        }

        if (form.emissionSources.length === 0) {
          alert('❌ Vui lòng thêm ít nhất một nguồn phát thải');
          return false;
        }

        // Validate Emission Sources
        for (let i = 0; i < form.emissionSources.length; i++) {
          const item = form.emissionSources[i];
          if (!item.category)
            newErrors[`emissionSources.${i}.category`] = 'Vui lòng chọn loại';
          if (!item.source)
            newErrors[`emissionSources.${i}.source`] = 'Vui lòng chọn nguồn';
          if (!item.activity?.trim())
            newErrors[`emissionSources.${i}.activity`] =
              'Vui lòng nhập hoạt động';
          if (!item.ghg)
            newErrors[`emissionSources.${i}.ghg`] = 'Vui lòng chọn GHG';
        }

        // Validate Carbon Sinks
        for (let i = 0; i < form.carbonSinks.length; i++) {
          const item = form.carbonSinks[i];
          if (!item.areaHa?.toString().trim())
            newErrors[`carbonSinks.${i}.area`] = 'Vui lòng nhập diện tích';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
          // Scroll to first error
          // setTimeout because DOM update needs to happen first
          setTimeout(() => {
            const firstErrorKey = Object.keys(newErrors)[0];
            const elementById = document.getElementById(firstErrorKey);
            if (elementById) {
              elementById.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
              elementById.focus();
            } else {
              const firstError = document.querySelector('.error-boundary');
              firstError?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
            }
          }, 100);
          return false;
        }

        return true;
      }
      case 'scope1': {
        const newErrors: Record<string, string> = {};
        const hasStationary = form.fixedCombustion.length > 0;
        const hasMobile = form.mobileCombustion.length > 0;
        const hasFugitive = form.fugitiveEmissions.length > 0;

        if (!hasStationary && !hasMobile && !hasFugitive) {
          alert(
            '❌ Vui lòng nhập ít nhất một nguồn phát thải Scope 1 (đốt cháy cố định, di động hoặc phát tán).',
          );
          return false;
        }

        // Validate Fixed Combustion
        for (let i = 0; i < form.fixedCombustion.length; i++) {
          const item = form.fixedCombustion[i];
          if (!item.fuelType)
            newErrors[`fixedCombustion.${i}.fuelType`] =
              'Vui lòng chọn nhiên liệu';
          if (!item.activityData?.toString().trim()) {
            newErrors[`fixedCombustion.${i}.activityData`] =
              'Vui lòng nhập số liệu';
          } else if (parseFloat(item.activityData.toString()) <= 0) {
            newErrors[`fixedCombustion.${i}.activityData`] =
              'Số liệu phải lớn hơn 0';
          }
          if (!item.dataSource)
            newErrors[`fixedCombustion.${i}.dataSource`] =
              'Vui lòng chọn nguồn';
        }

        // Validate Mobile Combustion
        for (let i = 0; i < form.mobileCombustion.length; i++) {
          const item = form.mobileCombustion[i];
          if (!item.fuelType)
            newErrors[`mobileCombustion.${i}.fuelType`] =
              'Vui lòng chọn nhiên liệu';
          if (!item.activityData?.toString().trim()) {
            newErrors[`mobileCombustion.${i}.activityData`] =
              'Vui lòng nhập số liệu';
          } else if (parseFloat(item.activityData.toString()) <= 0) {
            newErrors[`mobileCombustion.${i}.activityData`] =
              'Số liệu phải lớn hơn 0';
          }
          if (!item.dataSource)
            newErrors[`mobileCombustion.${i}.dataSource`] =
              'Vui lòng chọn nguồn';
        }

        // Validate Fugitive Emissions
        for (let i = 0; i < form.fugitiveEmissions.length; i++) {
          const item = form.fugitiveEmissions[i];
          if (!item.sourceName?.trim())
            newErrors[`fugitiveEmissions.${i}.sourceName`] =
              'Vui lòng nhập nguồn phát tán';
          if (!item.refrigerant)
            newErrors[`fugitiveEmissions.${i}.refrigerant`] =
              'Vui lòng chọn môi chất';
          if (!item.topUpAmount?.toString().trim()) {
            newErrors[`fugitiveEmissions.${i}.topUpAmount`] =
              'Vui lòng nhập lượng nạp';
          } else if (parseFloat(item.topUpAmount.toString()) < 0) {
            newErrors[`fugitiveEmissions.${i}.topUpAmount`] =
              'Lượng nạp không được âm';
          }
          if (!item.quantity?.toString().trim()) {
            newErrors[`fugitiveEmissions.${i}.quantity`] =
              'Vui lòng nhập số lượng';
          } else if (parseInt(item.quantity.toString()) <= 0) {
            newErrors[`fugitiveEmissions.${i}.quantity`] =
              'Số lượng phải lớn hơn 0';
          }
          if (!item.dataSource)
            newErrors[`fugitiveEmissions.${i}.dataSource`] =
              'Vui lòng chọn nguồn';
        }

        // Validate Wastewater
        // Validate Wastewater
        for (let i = 0; i < form.wastewater.length; i++) {
          const m = form.wastewater[i];
          const hasVal1 =
            m.val1 !== undefined &&
            m.val1 !== null &&
            m.val1?.toString().trim() !== '';
          const hasVal2 =
            m.val2 !== undefined &&
            m.val2 !== null &&
            m.val2?.toString().trim() !== '';

          // If any data is entered for this month, validate all fields in the row
          if (hasVal1 || hasVal2) {
            if (!hasVal1) {
              newErrors[`wastewater.${i}.val1`] = 'Nhập số ngày';
            } else {
              const days = parseFloat(m.val1);
              if (days < 0 || days > 31)
                newErrors[`wastewater.${i}.val1`] = '0-31 ngày';
            }

            if (!hasVal2) {
              newErrors[`wastewater.${i}.val2`] = 'Nhập SL nhân viên';
            } else {
              const count = parseFloat(m.val2);
              if (count < 0 || !Number.isInteger(count))
                newErrors[`wastewater.${i}.val2`] = 'SL phải là số nguyên >= 0';
            }

            if (!m.dataSource) {
              newErrors[`wastewater.${i}.dataSource`] = 'Vui lòng chọn nguồn';
            }
          }
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
          setTimeout(() => {
            const firstErrorKey = Object.keys(newErrors)[0];
            const elementById = document.getElementById(firstErrorKey);
            if (elementById) {
              elementById.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
              elementById.focus();
            } else {
              document.querySelector('.error-boundary')?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
            }
          }, 100);
          return false;
        }

        return true;
      }
      case 'scope2': {
        const newErrors: Record<string, string> = {};

        const hasElectricityData = form.electricity.some(
          (item) =>
            item.val1?.toString().trim() !== '' &&
            parseFloat(item.val1.toString()) > 0,
        );

        if (!hasElectricityData) {
          alert('❌ Vui lòng nhập dữ liệu tiêu thụ điện ít nhất một tháng.');
          return false;
        }

        // Validate Electricity data
        for (let i = 0; i < form.electricity.length; i++) {
          const item = form.electricity[i];
          const hasVal = item.val1?.toString().trim() !== '';
          const valNum = hasVal ? parseFloat(item.val1.toString()) : 0;

          if (hasVal && valNum > 0) {
            if (!item.dataSource) {
              newErrors[`electricity.${i}.dataSource`] =
                'Vui lòng chọn nguồn dữ liệu';
            }
          }
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
          setTimeout(() => {
            const firstErrorKey = Object.keys(newErrors)[0];
            const elementById = document.getElementById(firstErrorKey);
            if (elementById) {
              elementById.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
              elementById.focus();
            }
          }, 100);
          return false;
        }

        return true;
      }
      case 'scope3': {
        const newErrors: Record<string, string> = {};

        // Scope 3 is optional overall, but rows must be valid if added
        if (form.scope3Emissions && form.scope3Emissions.length > 0) {
          for (let i = 0; i < form.scope3Emissions.length; i++) {
            const item = form.scope3Emissions[i];
            if (!item.category)
              newErrors[`scope3Emissions.${i}.category`] = 'Vui lòng chọn loại';
            if (!item.emissionValue?.toString().trim()) {
              newErrors[`scope3Emissions.${i}.emissionValue`] =
                'Vui lòng nhập giá trị';
            } else if (parseFloat(item.emissionValue.toString()) <= 0) {
              newErrors[`scope3Emissions.${i}.emissionValue`] =
                'Giá trị phải lớn hơn 0';
            }
            if (!item.dataSource)
              newErrors[`scope3Emissions.${i}.dataSource`] =
                'Vui lòng chọn nguồn';
          }
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
          setTimeout(() => {
            const firstErrorKey = Object.keys(newErrors)[0];
            const elementById = document.getElementById(firstErrorKey);
            if (elementById) {
              elementById.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
              elementById.focus();
            }
          }, 100);
          return false;
        }

        return true;
      }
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
            isEditingReport={!!reportId}
            errors={errors}
            provinces={provinces}
            districts={districts}
            onBlur={handleBlur}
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
            errors={errors}
          />
        );
      case 'scope2':
        return (
          <Scope2Tab
            form={form}
            onDeepChange={handleDeepChange}
            enabledCategories={enabledCategories}
            errors={errors}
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
            errors={errors}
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
      toast.error('Lỗi xác thực', {
        description:
          'Không tìm thấy thông tin công ty. Vui lòng đăng nhập lại.',
        className: 'rounded-3xl border-0 shadow-2xl p-6 bg-white',
        icon: <AlertCircle className="text-rose-500" size={18} />,
      });
      return;
    }

    const companyId = parseInt(user.companyId);

    // Use a loading toast for feedback
    const loadingToastId = toast.loading('Đang lưu dữ liệu...', {
      description: 'Hệ thống đang xử lý dữ liệu kiểm kê của bạn.',
      className: 'rounded-3xl border-0 shadow-2xl p-6 bg-white',
    });

    console.log('Saving facility data:', form);
    console.log('Company ID:', companyId);
    console.log('Emission results:', results);

    const result = await saveCompleteFacility(form, companyId);

    toast.dismiss(loadingToastId);

    if (result.success) {
      // Store ghgReportId from the response
      if (result.data?.ghgReport?.id) {
        setGhgReportId(result.data.ghgReport.id.toString());
      }

      toast.success(
        isOnboarding
          ? 'Chào mừng bạn đến với GreenTrack!'
          : 'Đã lưu thành công!',
        {
          description: isOnboarding
            ? 'Hoàn tất thiết lập cơ sở đầu tiên. Bạn đang được chuyển hướng...'
            : 'Dữ liệu báo cáo KNK đã được cập nhật vào hệ thống.',
          icon: (
            <div className="w-11 h-11 bg-emerald-50 rounded-[1.25rem] flex items-center justify-center border border-emerald-100/30 shadow-sm shrink-0">
              <CheckCircle2
                className="text-emerald-600"
                size={22}
                strokeWidth={2.5}
              />
            </div>
          ),
          className:
            'rounded-[1.5rem] border-0 shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-5 bg-white backdrop-blur-xl',
          duration: 4000,
        },
      );

      if (isOnboarding) {
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 2000);
      } else {
        setCompletedTabs(
          new Set([
            'general',
            'scope1',
            'scope2',
            'scope3',
            'overview',
            'output',
          ]),
        );
        setCurrentTab('output');

        // Reset interaction flag after manual save
        hasInteracted.current = false;

        // Clear local storage on success
        localStorage.removeItem(STORAGE_KEY);
      }
    } else {
      console.error('Save error details:', result.error);

      let errorMessage = 'Đã có lỗi xảy ra trong quá trình lưu.';
      let errorDetails: string[] = [];

      if (Array.isArray(result.error)) {
        errorMessage = 'Vui lòng kiểm tra lại các thông tin sau:';
        errorDetails = result.error;
      } else if (typeof result.error === 'string') {
        errorMessage = result.error;
      }

      toast.error('Lưu thất bại', {
        description: (
          <div className="flex flex-col gap-1.5 mt-1">
            <span className="font-semibold text-slate-700">{errorMessage}</span>
            {errorDetails.length > 0 && (
              <ul className="list-disc pl-4 text-xs space-y-1 text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-100">
                {errorDetails.map((err, idx) => (
                  <li key={idx} className="leading-tight">
                    {err}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ),
        className: 'rounded-2xl border-0 shadow-2xl p-5 bg-white',
        icon: <AlertCircle className="text-rose-500 mt-1" size={20} />,
        duration: Math.max(5000, errorDetails.length * 1000), // Adjust duration based on error length
      });
    }
  };

  return (
    <div
      className={
        isOnboarding
          ? 'min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-start justify-center py-6 px-4 relative'
          : 'min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800 relative'
      }
    >
      {isLoadingFacility && (
        <div className="absolute inset-0 bg-white/60 z-50 flex items-center justify-center backdrop-blur-sm rounded-lg">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-100 border-t-emerald-600 mb-2"></div>
            <p className="text-sm font-semibold text-emerald-800">
              Đang tải dữ liệu...
            </p>
          </div>
        </div>
      )}
      {isOnboarding && (
        <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Onboarding Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
            <h1 className="text-2xl font-bold">Thêm Cơ sở đầu tiên</h1>
            <p className="text-blue-100 text-sm mt-1">
              Bước 2/2: Tạo cơ sở và kiểm kê khí nhà kính năm đầu tiên
            </p>
          </div>

          {/* Progress Bar */}
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <span className="font-medium text-slate-500 text-sm">
                  Thông tin công ty
                </span>
              </div>
              <div className="flex-1 h-0.5 bg-blue-600"></div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <span className="font-medium text-slate-900 text-sm">
                  Cơ sở đầu tiên
                </span>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <TabNavigation
            currentTab={currentTab}
            onTabChange={setCurrentTab}
            completedTabs={completedTabs}
            scope3Enabled={scope3Enabled}
          />

          {/* Content */}
          <div className="px-6 pb-6">
            {renderTab()}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-slate-200 mt-6">
              <button
                type="button"
                onClick={() => {
                  if (currentTab === 'general') {
                    navigate('/onboarding/company');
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
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition-all"
              >
                <ArrowLeft size={20} />
                <span>Quay lại</span>
              </button>

              {currentTab !== 'output' && currentTab !== 'overview' && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg flex items-center gap-2 transition-all"
                >
                  Tiếp theo <ChevronRight size={18} />
                </button>
              )}

              {currentTab === 'overview' && !isViewingOutput && (
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-8 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-lg flex items-center gap-2 transition-all"
                >
                  <Save size={18} /> Hoàn tất thiết lập
                </button>
              )}

              {currentTab === 'output' && !isViewingOutput && (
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
                      {isViewingOutput
                        ? 'Kết quả kiểm kê khí nhà kính'
                        : facilityId
                          ? 'Thêm Báo cáo mới'
                          : 'Thêm Cơ sở mới'}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      {facilityId
                        ? `Kiểm kê khí nhà kính cho cơ sở: ${form.facilityName || 'Đang tải...'}`
                        : 'Kiểm kê khí nhà kính theo ISO 14064-1:2018'}
                    </p>
                    {facilityId && existingReportYears.length > 0 && (
                      <p className="text-xs text-orange-600 mt-1">
                        ⚠️ Đã có báo cáo cho năm:{' '}
                        {existingReportYears.join(', ')}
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
                    // Clear storage if user cancels explicitly
                    localStorage.removeItem(STORAGE_KEY);
                    // If onboarding, go back to company setup, else to facilities list
                    navigate(
                      isOnboarding ? '/onboarding/company' : '/facilities',
                    );
                  } else if (currentTab === 'output' && isViewingOutput) {
                    // When viewing output, navigate appropriately
                    navigate(isOnboarding ? '/dashboard' : '/facilities');
                  } else if (currentTab === 'output' && !isViewingOutput) {
                    // After saving, navigate appropriately
                    navigate(isOnboarding ? '/dashboard' : '/facilities');
                  } else {
                    // Navigate back to previous tab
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
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition-all"
              >
                <ArrowLeft size={20} />
                <span>Quay lại</span>
              </button>

              <div className="flex gap-3">
                {currentTab !== 'output' &&
                  currentTab !== 'overview' &&
                  !isViewingOutput && (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg flex items-center gap-2 transition-all"
                    >
                      Tiếp theo <ChevronRight size={18} />
                    </button>
                  )}

                {currentTab === 'overview' && !isViewingOutput && (
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-8 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-lg flex items-center gap-2 transition-all"
                  >
                    <Save size={18} /> Hoàn tất thiết lập
                  </button>
                )}

                {currentTab === 'output' && !isViewingOutput && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(isOnboarding ? '/dashboard' : '/facilities')
                    }
                    className="px-6 py-3 bg-slate-600 text-white rounded-lg font-bold hover:bg-slate-700 shadow-lg flex items-center gap-2 transition-all"
                  >
                    Xem kết quả <ChevronRight size={18} />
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
