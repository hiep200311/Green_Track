import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Save, ArrowLeft, ChevronRight } from "lucide-react";

// Types & Constants
import { FacilityFormData, TabType, EmissionResults } from "./AddFacility/types";
import { ELECTRICITY_EF, WASTEWATER_EF } from "./AddFacility/constants";

// Components
import TabNavigation from "./AddFacility/TabNavigation";
import GeneralInfoTab from "./AddFacility/GeneralInfoTab";
import Scope1Tab from "./AddFacility/Scope1Tab";
import Scope2Tab from "./AddFacility/Scope2Tab";
import OutputTab from "./AddFacility/OutputTab";

const AddFacilityPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState<TabType>('general');
  const [completedTabs, setCompletedTabs] = useState<Set<TabType>>(new Set());

  // --- INITIAL STATE ---
  const [form, setForm] = useState<FacilityFormData>({
    // 1. Thông tin chung
    facilityName: "", capacity: "", address: "", businessLicense: "",
    repName: "", repDob: "", repNationality: "Việt Nam", repTitle: "", repContactAddress: "",
    
    // 2. Quy mô
    landArea: "", boundaryMethod: 'control', projectLocation: "", reportBoundaryDescription: "", 
    emissionSources: [], // Phạm vi nhận diện nguồn phát thải
    workerCount: "", designCapacity: "", initialCapital: "",
    
    // 3. Địa lý
    boundaryEast: "", boundaryWest: "", boundarySouth: "", boundaryNorth: "",
    infrastructureList: [{ name: "Nhà xưởng", area: "" }, { name: "Văn phòng", area: "" }],
    
    // 4. Danh mục thiết bị
    machineList: [],
    productionImage: null,
    productionDescription: "",

    // 5. Scope 1 Data
    fixedCombustion: [],
    mobileCombustion: [],
    fugitiveEmissions: [],
    wastewater: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "" })),

    // 6. Scope 2 Data
    electricity: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "", dataSource: "Hóa đơn điện lực" })),
  });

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
        return !!(form.facilityName && form.address && form.capacity && form.machineList.length > 0);
      case 'scope1':
        return form.fixedCombustion.length > 0 || form.mobileCombustion.length > 0 || form.fugitiveEmissions.length > 0;
      case 'scope2':
        return form.electricity.some(item => parseFloat(item.val1) > 0);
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
      
      const tabs: TabType[] = ['general', 'scope1', 'scope2', 'output'];
      const currentIndex = tabs.indexOf(currentTab);
      if (currentIndex < tabs.length - 1) {
        setCurrentTab(tabs[currentIndex + 1]);
      }
    } else {
      alert('Vui lòng điền đầy đủ thông tin trước khi chuyển sang bước tiếp theo');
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

    const scope1Total = fixed + mobile + fugitive + wastewater;
    const scope2Total = electricity;
    const total = scope1Total + scope2Total;

    return { fixed, mobile, fugitive, wastewater, scope1Total, scope2Total, total };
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
          />
        );
      case 'scope2':
        return (
          <Scope2Tab 
            form={form} 
            onDeepChange={handleDeepChange}
          />
        );
      case 'output':
        return <OutputTab results={results} />;
      default:
        return null;
    }
  };

  const handleSave = () => {
    // TODO: Call API to save data
    console.log('Saving facility data:', form);
    console.log('Emission results:', results);
    alert('Dữ liệu đã được lưu thành công! (Mock - chưa kết nối API)');
    navigate('/facilities');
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
                <h1 className="text-2xl font-bold text-slate-800">Thêm Cơ sở mới</h1>
                <p className="text-sm text-slate-500 mt-0.5">Kiểm kê khí nhà kính theo ISO 14064-1:2018</p>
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
            onClick={() => navigate("/facilities")} 
            className="px-6 py-3 bg-white border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
          >
            Hủy bỏ
          </button>
          
          <div className="flex gap-3">
            {currentTab !== 'output' && (
              <button 
                type="button" 
                onClick={handleNext}
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center gap-2 transition-all"
              >
                Tiếp theo <ChevronRight size={18}/>
              </button>
            )}
            
            {currentTab === 'output' && (
              <button 
                type="button" 
                onClick={handleSave}
                className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center gap-2 transition-all"
              >
                <Save size={18}/> Lưu & Hoàn thành
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddFacilityPage;
