import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalculatorSlider } from './CalculatorSlider';
import { Button } from '@/components/ui/button';
import { 
  TreePine, 
  Building2, 
  User, 
  Leaf,
  Info,
  RotateCcw,

  PieChart,
  TrendingUp,
  Users,
  Utensils,
  Zap,
  Trash2,
  Fuel,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { calculateForestCarbon, calculateEnterpriseFootprint, calculateIndividualFootprint } from '../../utils/carbonCalculations';

export const CarbonCalculator = () => {
  const [activeTab, setActiveTab] = useState('forest');

  // Forest State
  const [forestArea, setForestArea] = useState(10); // ha
  const [forestAge, setForestAge] = useState(5); // years
  const [density, setDensity] = useState(1000); // trees/ha
  const [forestType, setForestType] = useState('pine'); // UI only, logic uses Pine constants

  // Business State (Enterprise)
  const [electricity, setElectricity] = useState(5000); // kWh/month
  const [waste, setWaste] = useState(500); // kg/month
  const [fuel, setFuel] = useState(1000); // liters/month
  const [staff, setStaff] = useState(50); // people

  // Personal State (Individual)
  const [personalElectricity, setPersonalElectricity] = useState(200); // kWh/month
  const [flightHours, setFlightHours] = useState(10); // hours/year
  const [carKm, setCarKm] = useState(100); // km/week
  const [dietType, setDietType] = useState('medium'); // diet type

  // Result State
  const [result, setResult] = useState(0);
  const [potentialResult, setPotentialResult] = useState(0);
  const [isAbsorption, setIsAbsorption] = useState(true);
  
  // Breakdown State for Charts
  const [breakdown, setBreakdown] = useState<{label: string, value: number, color: string, percent: number}[]>([]);

  // Reset Handler
  const handleReset = () => {
    if (activeTab === 'forest') {
        setForestArea(10); setForestAge(5); setDensity(1000); setForestType('pine');
    } else if (activeTab === 'business') {
        setElectricity(5000); setWaste(500); setFuel(1000); setStaff(50);
    } else {
        setPersonalElectricity(200); setFlightHours(10); setCarKm(100); setDietType('medium');
    }
  };

  // Real-time Calculation Effect
  useEffect(() => {
    let calculated = 0; // In Tonnes CO2
    let type = true;
    let currentBreakdown: {label: string, value: number, color: string, percent: number}[] = [];

    if (activeTab === 'forest') {
      const { total_stock, annual_credits } = calculateForestCarbon(forestAge, density, forestArea, forestType);
      calculated = annual_credits;
      type = true;
      
      currentBreakdown = [
          { label: 'Hấp thụ năm nay', value: annual_credits, color: 'bg-green-500', percent: 100 }
      ];
      setPotentialResult(annual_credits * 1.35); 

    } else if (activeTab === 'business') {
      // Enterprise Logic: Inputs are MONTHLY. 
      // Need to convert to ANNUAL for the standard calculation.
      
      const annualElec = electricity * 12;
      const annualFuel = fuel * 12; 
      // Note: "Fuel" (generic) is mapped to Diesel (closest heavy fuel proxy for enterprise)
      const annualWaste = waste * 12;

      // Calculate CO2 from Energy
      const tCO2_Energy = calculateEnterpriseFootprint({
          electricity_kwh: annualElec,
          gasoline_liters: 0,
          diesel_liters: annualFuel, // Mapping Generic Fuel -> Diesel
          coal_tons: 0
      });

      // Calculate CO2 from Waste (Manual addition as util might not cover specific waste factor for enterprise yet)
      // Using factor 0.5 kgCO2/kg (same as Individual)
      const tCO2_Waste = (annualWaste * 0.5) / 1000;

      calculated = tCO2_Energy + tCO2_Waste;
      type = false;

      // Breakdown
      const e = annualElec * 0.6766;
      const f = annualFuel * 2.68;
      const w = annualWaste * 0.5;
      const totalKg = e + f + w || 1;

      currentBreakdown = [
          { label: 'Điện năng', value: e/1000, color: 'bg-blue-500', percent: (e / totalKg) * 100 },
          { label: 'Nhiên liệu', value: f/1000, color: 'bg-orange-500', percent: (f / totalKg) * 100 },
          { label: 'Chất thải', value: w/1000, color: 'bg-slate-500', percent: (w / totalKg) * 100 },
      ];
      setPotentialResult(calculated * 0.85); // Reduction target

    } else {
      // Personal
      const kgCO2 = calculateIndividualFootprint({
          electricity_kwh: personalElectricity,
          flight_hours: flightHours,
          car_km: carKm,
          diet_type: dietType
      });
      
      calculated = kgCO2 / 1000;
      type = false;

      // Breakdown
      const DIET_FACTORS: Record<string, number> = {
        'high_meat': 3300, 'medium': 2500, 'low_meat': 1900, 'vegetarian': 1700, 'vegan': 1500
      };

      const co2E = personalElectricity * 12 * 0.6766;
      const co2F = flightHours * 200;
      const co2C = (carKm * 52 / 100) * 8.0 * 2.3; // 8L/100km
      const co2D = DIET_FACTORS[dietType] || 2500;
      const totalKg = co2E + co2F + co2C + co2D || 1;

      currentBreakdown = [
          { label: 'Điện năng', value: co2E/1000, color: 'bg-blue-500', percent: (co2E / totalKg) * 100 },
          { label: 'Máy bay', value: co2F/1000, color: 'bg-sky-400', percent: (co2F / totalKg) * 100 },
          { label: 'Xe hơi', value: co2C/1000, color: 'bg-orange-500', percent: (co2C / totalKg) * 100 },
          { label: 'Ăn uống', value: co2D/1000, color: 'bg-green-500', percent: (co2D / totalKg) * 100 },
      ];
      setPotentialResult(calculated * 0.85);
    }

    setResult(calculated);
    setIsAbsorption(type);
    setBreakdown(currentBreakdown);
  }, [activeTab, forestArea, forestAge, density, forestType, electricity, fuel, waste, staff, personalElectricity, flightHours, carKm, dietType]);

  return (
    <Card className="w-full border-0 shadow-lg bg-white overflow-hidden flex flex-col h-full rounded-2xl ring-1 ring-slate-200/60 pb-0">
      {/* --- APP HEADER --- */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-3">
             <div className="bg-green-50 p-2 rounded-lg border border-green-100">
                <Leaf className="h-5 w-5 text-green-600" />
             </div>
             <div>
                <h2 className="font-bold text-slate-800 text-lg leading-tight">GreenTrack Calculator</h2>
                <p className="text-xs text-slate-400 font-medium">Phiên bản Doanh nghiệp v2.0</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
             <TooltipProvider>
                <Tooltip>
                   <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={handleReset} className="h-8 w-8 text-slate-400 hover:text-slate-600">
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                   </TooltipTrigger>
                   <TooltipContent>Đặt lại</TooltipContent>
                </Tooltip>
             </TooltipProvider>

          </div>
      </div>

      <div className="grid lg:grid-cols-12 h-full min-h-[500px]">
        {/* --- LEFT PANEL: INPUTS --- */}
        <div className="lg:col-span-7 bg-white border-r border-slate-100 flex flex-col h-full overflow-hidden">
          
          <div className="p-4 md:p-5 overflow-y-auto custom-scrollbar h-full">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
              
              {/* Modern Segmented Control Tabs */}
              <TabsList className="w-full grid grid-cols-3 h-10 p-1 bg-slate-100 rounded-lg">
                <TabsTrigger value="forest" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm transition-all font-semibold text-sm">
                  <TreePine className="h-4 w-4 mr-2" /> Rừng
                </TabsTrigger>
                <TabsTrigger value="business" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm transition-all font-semibold text-sm">
                  <Building2 className="h-4 w-4 mr-2" /> Doanh nghiệp
                </TabsTrigger>
                <TabsTrigger value="personal" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-purple-700 data-[state=active]:shadow-sm transition-all font-semibold text-sm">
                  <User className="h-4 w-4 mr-2" /> Cá nhân
                </TabsTrigger>
              </TabsList>

              <div className="pt-2">
                {/* FOREST TAB */}
                <TabsContent value="forest" className="space-y-3 animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
                   
                   {/* Card 1: Forest Type Selection */}
                   <div className="bg-gradient-to-br from-green-50 to-white border border-green-100/50 p-4 rounded-xl space-y-2">
                      <label className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                          <Leaf className="h-4 w-4 text-green-600"/> Loại hình rừng
                      </label>
                      <Select value={forestType} onValueChange={setForestType}>
                        <SelectTrigger className="w-full h-10 bg-white border-green-100 hover:border-green-300 focus:ring-green-100 focus:border-green-400 rounded-lg text-slate-700 font-semibold shadow-sm transition-all text-sm">
                          <SelectValue placeholder="Chọn loại rừng" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pine">Rừng thông</SelectItem>
                          <SelectItem value="acacia">Rừng keo</SelectItem>
                          <SelectItem value="eucalyptus">Rừng bạch đàn</SelectItem>
                          <SelectItem value="mixed">Rừng hỗn giao</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex items-start gap-2 p-2 bg-green-100/30 rounded-lg">
                          <Info size={14} className="text-green-600 mt-0.5" />
                          <p className="text-[11px] text-green-700 font-medium leading-tight">Mô hình tính toán dựa trên sinh khối và trữ lượng carbon đặc thù của loài cây.</p>
                      </div>
                   </div>

                   {/* Card 2: Parameters Grid */}
                   <div className="bg-white border border-slate-100 px-4 pt-4 pb-0 rounded-xl space-y-4 shadow-sm">
                       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-1">
                           <TreePine className="h-3.5 w-3.5" /> Tham số sinh trưởng
                       </h3>

                       <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                          {/* Area Input */}
                          <CalculatorSlider 
                            label={
                                <span className="flex items-center gap-2 text-sm">
                                    <div className="p-0.5 rounded bg-green-100 text-green-600"><TrendingUp size={13}/></div>
                                    Diện tích
                                </span>
                            } 
                            value={forestArea} min={1} max={1000} unit="ha" onChange={setForestArea} color="green"
                          />

                          {/* Age Input */}
                          <CalculatorSlider 
                            label={
                                <span className="flex items-center gap-2 text-sm">
                                    <div className="p-0.5 rounded bg-green-100 text-green-600"><RotateCcw size={13}/></div>
                                    Tuổi rừng
                                </span>
                            } 
                            value={forestAge} min={1} max={50} unit="năm" onChange={setForestAge} color="green"
                          />

                          {/* Density Input - Full Width */}
                          <div className="sm:col-span-2 pt-1 border-t border-slate-50">
                             <CalculatorSlider 
                                label={
                                    <span className="flex items-center gap-2 text-sm">
                                        <div className="p-0.5 rounded bg-green-100 text-green-600"><Users size={13} /></div>
                                        Mật độ cây
                                    </span>
                                } 
                                value={density} min={500} max={3000} step={50} unit="cây/ha" onChange={setDensity} color="green"
                              />
                          </div>
                       </div>
                   </div>
                </TabsContent>

                {/* BUSINESS TAB (ENTERPRISE) */}
                <TabsContent value="business" className="space-y-4 animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
                   
                   {/* Section 1: Inputs Card */}
                   <div className="space-y-4">
                       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <Building2 className="h-3.5 w-3.5" /> Hoạt động vận hành
                       </h3>
                       <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                            <CalculatorSlider 
                                label={
                                    <span className="flex items-center gap-2 text-sm">
                                        <div className="p-0.5 rounded bg-blue-100 text-blue-600"><Zap size={13}/></div>
                                        Tiêu thụ điện (kWh/tháng)
                                    </span>
                                }
                                value={electricity} min={0} max={100000} step={100} unit="kWh" onChange={setElectricity} color="blue" hideSlider={true}
                            />
                            <CalculatorSlider 
                              label={
                                    <span className="flex items-center gap-2 text-sm">
                                        <div className="p-0.5 rounded bg-slate-100 text-slate-600"><Trash2 size={13}/></div>
                                        Chất thải (kg/tháng)
                                    </span>
                                }
                              value={waste} min={0} max={5000} step={10} unit="kg" onChange={setWaste} color="slate" hideSlider={true}
                            />
                             <CalculatorSlider 
                                label={
                                    <span className="flex items-center gap-2 text-sm">
                                        <div className="p-0.5 rounded bg-orange-100 text-orange-600"><Fuel size={13}/></div>
                                        Nhiên liệu (lít/tháng)
                                    </span>
                                }
                                value={fuel} min={0} max={20000} step={50} unit="lít" onChange={setFuel} color="orange" hideSlider={true}
                            />
                            <CalculatorSlider 
                              label={
                                    <span className="flex items-center gap-2 text-sm">
                                        <div className="p-0.5 rounded bg-indigo-100 text-indigo-600"><Users size={13}/></div>
                                        Số lượng nhân viên
                                    </span>
                                }
                              value={staff} min={1} max={2000} unit="người" onChange={setStaff} color="indigo" hideSlider={true}
                           />
                       </div>
                   </div>
                   
                   <div className="flex gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 text-xs mt-2">
                       <div className="p-2 bg-blue-50/50 rounded-full h-8 w-8 flex items-center justify-center flex-shrink-0">
                          <Info className="h-4 w-4 text-blue-600" />
                       </div>
                       <div className="pt-1">
                          <p className="font-semibold text-slate-800 mb-1">GHG Protocol Scope 1 & 2</p>
                          <p className="opacity-80">Áp dụng hệ số phát thải mới (2025) cho lưới điện Việt Nam và các loại nhiên liệu.</p>
                       </div>
                   </div>

                   {/* Breakdown Chart */}
                   <div className="mt-8 pt-6 border-t border-slate-100 animate-in fade-in-50 delay-150 duration-500">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <PieChart className="h-4 w-4" /> Phân tích thành phần
                        </h4>
                        <div className="space-y-4">
                        {breakdown.map((item, i) => (
                            <div key={i} className="group">
                                <div className="flex justify-between text-sm mb-1.5">
                                    <span className="font-medium text-slate-700 flex items-center gap-2">
                                        <div className={cn("w-2 h-2 rounded-full", item.color)} />
                                        {item.label}
                                    </span>
                                    <span className="font-bold text-slate-900">{Math.round(item.percent)}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className={cn("h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden", item.color)} 
                                        style={{ width: `${item.percent}%` }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                    </div>
                                </div>
                            </div>
                        ))}
                        </div>
                    </div>
                </TabsContent>
                
                 {/* PERSONAL TAB (INDIVIDUAL) */}
                 <TabsContent value="personal" className="space-y-4 animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
                    
                    {/* Compact Grid Layout for User Inputs */}
                    <div className="space-y-4">
                       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <User className="h-3.5 w-3.5" /> Thông tin lối sống
                       </h3>
                       <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                            {/* Input 1: Electricity */}
                            <CalculatorSlider 
                              label="Tiêu thụ điện hàng tháng (kWh)" value={personalElectricity} min={0} max={2000} step={10} unit="kWh" onChange={setPersonalElectricity} color="blue" hideSlider={true}
                           />

                           {/* Input 2: Flight */}
                           <CalculatorSlider 
                              label="Số giờ bay mỗi năm" value={flightHours} min={0} max={200} step={1} unit="giờ" onChange={setFlightHours} color="blue" hideSlider={true}
                           />

                           {/* Input 3: Car */}
                           <CalculatorSlider 
                              label="Số km lái xe mỗi tuần" value={carKm} min={0} max={2000} step={10} unit="km" onChange={setCarKm} color="orange" hideSlider={true}
                           />

                            {/* Input 4: Diet (Select) */}
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    Chế độ ăn
                                </label>
                                <Select value={dietType} onValueChange={setDietType}>
                                    <SelectTrigger className="w-full h-[46px] bg-white border-slate-200 focus:ring-green-100 focus:border-green-400 rounded-xl text-slate-700 font-medium">
                                       <SelectValue placeholder="Chọn chế độ ăn" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="high_meat">Ăn nhiều thịt (Hàng ngày)</SelectItem>
                                        <SelectItem value="medium">Ăn tạp (Thịt, rau, cá...)</SelectItem>
                                        <SelectItem value="low_meat">Ít thịt (1-2 lần/tuần)</SelectItem>
                                        <SelectItem value="vegetarian">Ăn chay (Có trứng/sữa)</SelectItem>
                                        <SelectItem value="vegan">Thuần chay (Vegan)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                       </div>
                    </div>

                    {/* Info Box */}
                    <div className="flex gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 text-xs mt-2">
                       <div className="p-2 bg-indigo-50/50 rounded-full h-8 w-8 flex items-center justify-center flex-shrink-0">
                          <Info className="h-4 w-4 text-indigo-600" />
                       </div>
                       <div className="pt-1">
                          <p className="font-semibold text-slate-800 mb-1">Lối sống Xanh</p>
                          <p className="opacity-80">Tính toán dựa trên mức tiêu thụ năng lượng và thói quen sinh hoạt hàng năm.</p>
                       </div>
                   </div>

                    {/* Breakdown Chart */}
                    <div className="mt-8 pt-6 border-t border-slate-100 animate-in fade-in-50 delay-150 duration-500">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <PieChart className="h-4 w-4" /> Phân tích thành phần
                        </h4>
                        <div className="space-y-4">
                        {breakdown.map((item, i) => (
                            <div key={i} className="group">
                                <div className="flex justify-between text-sm mb-1.5">
                                    <span className="font-medium text-slate-700 flex items-center gap-2">
                                        <div className={cn("w-2 h-2 rounded-full", item.color)} />
                                        {item.label}
                                    </span>
                                    <span className="font-bold text-slate-900">{Math.round(item.percent)}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className={cn("h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden", item.color)} 
                                        style={{ width: `${item.percent}%` }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                    </div>
                                </div>
                            </div>
                        ))}
                        </div>
                    </div>
                 </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>

        {/* --- RIGHT PANEL: REPORT --- */}
        <div className="lg:col-span-5 bg-slate-50 border-l border-slate-100 p-8 flex flex-col justify-between h-full relative overflow-hidden">
            {/* Decorative Background Pattern */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-white to-transparent opacity-60 rounded-bl-full pointer-events-none" />

            {/* HEADER SECTION */}
            <div className="relative z-10 mt-4">
                <div className="flex items-center gap-4 mb-8">
                    <div className={cn("p-2.5 rounded-xl shadow-sm bg-white border border-slate-100", isAbsorption ? "text-green-600" : "text-orange-600")}>
                        {isAbsorption ? <Leaf className="h-6 w-6" /> : <AlertCircle className="h-6 w-6" />}
                    </div>
                    <div>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                            {isAbsorption ? "Khả năng hấp thụ" : "Tổng lượng phát thải"}
                        </h3>
                        <p className="text-sm font-semibold text-slate-700">Ước tính hàng năm</p>
                    </div>
                </div>

                {/* BIG NUMBER */}
                <div className="mb-6">
                    <div className="flex items-baseline gap-2">
                        <span className="text-7xl font-extrabold tracking-tight text-slate-900">
                            {Math.round(result)}
                        </span>
                        <span className="text-xl font-bold text-slate-400">tấn CO₂e</span>
                    </div>
                    
                     {/* Dynamic Status Badge */}
                     <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold mt-6 border",
                         isAbsorption ? "bg-green-50 text-green-700 border-green-100" : "bg-orange-50 text-orange-700 border-orange-100"
                     )}>
                         {isAbsorption ? <TrendingUp size={14} className="stroke-[3px]" /> : <AlertCircle size={14} className="stroke-[3px]" />}
                         {isAbsorption 
                            ? "Đây là thông tin sơ bộ chỉ mang tính chất tham khảo" 
                            : "Đây là ước tính sơ bộ"
                         }
                     </div>
                </div>
            </div>
            
            {/* EDUCATIONAL VIDEO (Business/Personal) */}
            {activeTab !== 'forest' && (
                <div className="flex-1 flex flex-col justify-center py-4">
                    <div className="relative w-full rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-slate-900 group">
                        <div className="aspect-video">
                            <iframe 
                                width="100%" 
                                height="100%" 
                                src={activeTab === 'business' 
                                    ? "https://www.youtube.com/embed/z9_45fPCEnE?autoplay=1&mute=0&loop=1&playlist=z9_45fPCEnE" 
                                    : "https://www.youtube.com/embed/8q7_aV8eLUE?autoplay=1&mute=0&loop=1&playlist=8q7_aV8eLUE"
                                } 
                                title="Educational Video" 
                                frameBorder="0" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                allowFullScreen
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                    <p className="text-center text-xs text-slate-400 mt-3 font-medium flex items-center justify-center gap-1.5">
                        <Info className="h-3 w-3" />
                         {activeTab === 'business' 
                            ? "Tiêu điểm: \"Dấu chân carbon\" | VTV24" 
                            : 'Hiểu về Dấu chân Carbon - The Economist'
                        }
                    </p>
                </div>
            )}

            {/* OPPORTUNITY CARD (Bottom) */}
            <div className="relative z-10 bg-white rounded-2xl p-6 border border-slate-200/60 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] space-y-5">
                {activeTab === 'forest' && (
                    <div className="flex items-start gap-4">
                        <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl shrink-0 border border-blue-100">
                            <TrendingUp className="h-5 w-5" />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wide">Tiềm năng tối ưu hóa</h4>
                            <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-3xl font-bold text-blue-600 tracking-tight">
                                    {potentialResult.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                                <span className="text-sm font-semibold text-slate-400">tấn CO₂e/năm</span>
                            </div>
                            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                                Nâng cao mật độ và đa dạng sinh học có thể gia tăng 35% trữ lượng.
                            </p>
                        </div>
                    </div>
                )}

                <Button 
                    className="w-full bg-slate-900 text-white hover:bg-slate-800 h-11 rounded-xl font-medium shadow-lg shadow-slate-200" 
                    onClick={() => {
                        const links: Record<string, string> = {
                            forest: 'https://www.un-redd.org/',
                            business: 'https://ghgprotocol.org/',
                            personal: 'https://www.un.org/en/actnow'
                        };
                        window.open(links[activeTab] || links.business, '_blank');
                    }}
                >
                    Tham chiếu Chuẩn Quốc tế <ExternalLink className="h-4 w-4 ml-2" />
                </Button>
            </div>
        </div>
      </div>
    </Card>
  );
};
