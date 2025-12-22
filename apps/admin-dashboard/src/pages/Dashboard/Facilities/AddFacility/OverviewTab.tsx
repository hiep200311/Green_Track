import React from "react";
import { FacilityFormData } from "./types";
import { Building2, User, Cog, Image, Droplets, MapPin, Layers, Zap, Flame, Wind, Globe } from "lucide-react";
import { SCOPE3_CATEGORIES } from "./Scope3Tab";
import { API_BASE_URL } from '@/services/api';

// Helper function to get Scope 3 category label from SCOPE3_CATEGORIES
const getScope3CategoryLabel = (category: string): string => {
  const found = SCOPE3_CATEGORIES.find(cat => cat.value === category);
  return found?.label || category;
};

interface OverviewTabProps {
  form: FacilityFormData;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ form }) => {
  return (
    <div className="space-y-6 bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <div className="flex items-center gap-2 pb-4 border-b border-slate-200">
        <Layers className="text-emerald-600" size={24} />
        <h2 className="text-2xl font-bold text-slate-800">Tổng quan dữ liệu</h2>
      </div>
      
      <p className="text-slate-600 -mt-2">
        Xem lại toàn bộ thông tin đã nhập trước khi hoàn tất. Nhấn "Quay lại chỉnh sửa" để sửa đổi.
      </p>

      {/* Section 1: Facility Information */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Thông tin cơ sở</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-600 font-medium">Tên cơ sở:</span>
            <p className="text-slate-900 font-semibold mt-1">{form.facilityName || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Công suất:</span>
            <p className="text-slate-900 font-semibold mt-1">{form.capacity || "—"}</p>
          </div>
          <div className="col-span-2">
            <span className="text-slate-600 font-medium">Địa chỉ:</span>
            <p className="text-slate-900 mt-1">{form.address || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Giấy phép kinh doanh:</span>
            <p className="text-slate-900 mt-1">{form.businessLicense || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Năm báo cáo:</span>
            <p className="text-slate-900 font-semibold mt-1">{form.reportYear || "—"}</p>
          </div>
        </div>
      </div>

      {/* Section 2: Legal Representative */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <User className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Người đại diện pháp lý</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-600 font-medium">Họ và tên:</span>
            <p className="text-slate-900 font-semibold mt-1">{form.repName || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Ngày sinh:</span>
            <p className="text-slate-900 mt-1">{form.repDob || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Quốc tịch:</span>
            <p className="text-slate-900 mt-1">{form.repNationality || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Chức danh:</span>
            <p className="text-slate-900 mt-1">{form.repTitle || "—"}</p>
          </div>
        </div>
      </div>

      {/* Section 3: Equipment List */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Cog className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Danh mục thiết bị ({form.machineList.length})</h3>
        </div>
        {form.machineList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 border-b border-slate-300">
                <tr>
                  <th className="px-3 py-2 text-left text-slate-900 font-semibold">Tên thiết bị</th>
                  <th className="px-3 py-2 text-left text-slate-900 font-semibold">Công suất</th>
                  <th className="px-3 py-2 text-left text-slate-900 font-semibold">Thương hiệu</th>
                  <th className="px-3 py-2 text-left text-slate-900 font-semibold">Nhiên liệu</th>
                  <th className="px-3 py-2 text-left text-slate-900 font-semibold">Số lượng</th>
                </tr>
              </thead>
              <tbody>
                {form.machineList.map((machine, idx) => (
                  <tr key={idx} className="border-b border-slate-200">
                    <td className="px-3 py-2 text-slate-900">{machine.name}</td>
                    <td className="px-3 py-2 text-slate-700">{machine.capacity}</td>
                    <td className="px-3 py-2 text-slate-700">{machine.brand}</td>
                    <td className="px-3 py-2 text-slate-700">{machine.fuelType}</td>
                    <td className="px-3 py-2 text-slate-700">{machine.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-600 text-sm">Chưa có thiết bị nào.</p>
        )}
      </div>

      {/* Section 4: Production Process */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Image className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Quy trình sản xuất ({form.productionProcesses?.length || 0})</h3>
        </div>
        {form.productionProcesses && form.productionProcesses.length > 0 ? (
          <div className="space-y-4">
            {form.productionProcesses.map((process, idx) => (
              <div key={idx} className="bg-white p-4 rounded-lg border border-slate-200">
                <h4 className="text-sm font-semibold text-slate-700 mb-2">Quy trình {idx + 1}</h4>
                {(process.imageUrl || process.image) && (
                  <img 
                    src={
                      process.imageUrl 
                        ? (process.imageUrl.startsWith('http') ? process.imageUrl : `${API_BASE_URL}${process.imageUrl}`)
                        : (process.image ? URL.createObjectURL(process.image) : '')
                    } 
                    alt={`Production process ${idx + 1}`} 
                    className="w-full max-w-md h-48 object-contain bg-white rounded border border-slate-200 mb-3"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                )}
                <p className="text-slate-700 text-sm whitespace-pre-wrap">
                  {process.description || "Không có mô tả."}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-600 text-sm">Chưa có quy trình sản xuất nào.</p>
        )}
      </div>

      {/* Section 5: Wastewater Treatment */}
      {form.wastewaterProcesses && form.wastewaterProcesses.length > 0 && (
        <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <Droplets className="text-slate-700" size={20} />
            <h3 className="text-lg font-semibold text-slate-900">Công trình xử lý ({form.wastewaterProcesses.length})</h3>
          </div>
          <div className="space-y-4">
            {form.wastewaterProcesses.map((process, idx) => (
              <div key={idx} className="bg-white p-4 rounded-lg border border-slate-200">
                <h4 className="text-sm font-semibold text-slate-700 mb-2">
                  Công trình {idx + 1} - {process.treatmentType === 'WASTEWATER' ? 'Xử lý nước thải' : 
                    process.treatmentType === 'AIR_EMISSION' ? 'Xử lý khí thải' : 
                    process.treatmentType === 'SOLID_WASTE' ? 'Xử lý chất thải rắn' : 
                    process.customTreatmentType || process.treatmentType}
                </h4>
                {(process.imageUrl || process.image) && (
                  <img 
                    src={
                      process.imageUrl
                        ? (process.imageUrl.startsWith('http') ? process.imageUrl : `${API_BASE_URL}${process.imageUrl}`)
                        : (process.image ? URL.createObjectURL(process.image) : '')
                    } 
                    alt={`Treatment process ${idx + 1}`} 
                    className="w-full max-w-md h-48 object-contain bg-white rounded border border-slate-200 mb-3"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                )}
                <p className="text-slate-700 text-sm whitespace-pre-wrap">
                  {process.description || "Không có mô tả."}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 6: Report Scale */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Quy mô & Ranh giới báo cáo</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-600 font-medium">Diện tích đất:</span>
            <p className="text-slate-900 mt-1">{form.landArea ? `${form.landArea} m²` : "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Phương pháp kiểm soát:</span>
            <p className="text-slate-900 mt-1">
              {form.boundaryMethod === 'OPERATIONAL_CONTROL' ? 'Kiểm soát điều hành' : 'Kiểm soát tài chính'}
            </p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Số lao động:</span>
            <p className="text-slate-900 mt-1">{form.workerCount || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Công suất thiết kế:</span>
            <p className="text-slate-900 mt-1">{form.designCapacity || "—"}</p>
          </div>
          <div className="col-span-2">
            <span className="text-slate-600 font-medium">Vị trí dự án:</span>
            <p className="text-slate-900 mt-1">{form.projectLocation || "—"}</p>
          </div>
        </div>
      </div>

      {/* Section 7: Geographic Boundaries */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Ranh giới địa lý</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-600 font-medium">Phía Đông:</span>
            <p className="text-slate-900 mt-1">{form.boundaryEast || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Phía Tây:</span>
            <p className="text-slate-900 mt-1">{form.boundaryWest || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Phía Nam:</span>
            <p className="text-slate-900 mt-1">{form.boundarySouth || "—"}</p>
          </div>
          <div>
            <span className="text-slate-600 font-medium">Phía Bắc:</span>
            <p className="text-slate-900 mt-1">{form.boundaryNorth || "—"}</p>
          </div>
        </div>
      </div>

      {/* Section 8: Infrastructure */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Hạ tầng ({form.infrastructureList.length})</h3>
        </div>
        {form.infrastructureList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 border-b border-slate-300">
                <tr>
                  <th className="px-3 py-2 text-left text-slate-900 font-semibold">Hạng mục</th>
                  <th className="px-3 py-2 text-left text-slate-900 font-semibold">Diện tích (m²)</th>
                </tr>
              </thead>
              <tbody>
                {form.infrastructureList.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-200">
                    <td className="px-3 py-2 text-slate-900">{item.name}</td>
                    <td className="px-3 py-2 text-slate-700">{item.area}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-600 text-sm">Chưa có hạng mục nào.</p>
        )}
      </div>

      

      {/* Section 9: Scope 1 Data Summary */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="text-orange-700" size={20} />
          <h3 className="text-lg font-semibold text-orange-900">Scope 1 - Tổng hợp</h3>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center border-b border-orange-200 pb-2">
            <span className="text-slate-600 font-medium">Đốt cháy cố định:</span>
            <span className="text-orange-900 font-semibold">{form.fixedCombustion.length} dòng dữ liệu</span>
          </div>
          <div className="flex justify-between items-center border-b border-orange-200 pb-2">
            <span className="text-slate-600 font-medium">Đốt cháy di động:</span>
            <span className="text-orange-900 font-semibold">{form.mobileCombustion.length} dòng dữ liệu</span>
          </div>
          <div className="flex justify-between items-center border-b border-orange-200 pb-2">
            <span className="text-slate-600 font-medium">Khí phát tán (Refrigerant):</span>
            <span className="text-orange-900 font-semibold">{form.fugitiveEmissions.length} dòng dữ liệu</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600 font-medium">Xả thải nước thải:</span>
            <span className="text-orange-900 font-semibold">
              {form.wastewater.filter(w => w.val1 || w.val2).length} tháng có dữ liệu
            </span>
          </div>
        </div>
      </div>

      {/* Section 10: Scope 2 Data Summary */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="text-slate-700" size={20} />
          <h3 className="text-lg font-semibold text-slate-900">Scope 2 - Điện năng tiêu thụ</h3>
        </div>
        <div className="text-sm">
          <div className="flex justify-between items-center">
            <span className="text-slate-600 font-medium">Số tháng có dữ liệu:</span>
            <span className="text-slate-900 font-semibold">
              {form.electricity.filter(e => e.val1).length}/12 tháng
            </span>
          </div>
        </div>
      </div>



    

      {/* Section 12: Scope 3 Data Summary */}
      <div className="bg-purple-50 p-5 rounded-lg border border-purple-200">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="text-purple-700" size={20} />
          <h3 className="text-lg font-semibold text-purple-900">Scope 3 - Phát thải gián tiếp khác</h3>
        </div>
        {form.scope3Emissions && form.scope3Emissions.length > 0 ? (
          <div className="space-y-3">
            {/* Group by category */}
            {['CAT3_TRANSPORT', 'CAT4_EXTERNAL_USE', 'CAT5_ORG_PRODUCTS', 'CAT6_OTHER'].map(category => {
              const items = form.scope3Emissions.filter(e => e.category === category && e.emissionValue);
              if (items.length === 0) return null;
              
              const categoryTotal = items.reduce((sum, item) => sum + parseFloat(item.emissionValue || '0'), 0);
              
              return (
                <div key={category} className="pb-2 last:border-b-0">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 font-medium text-sm">{getScope3CategoryLabel(category)}:</span>
                    <span className="text-purple-900 font-semibold">{categoryTotal.toFixed(2)} tCO₂e</span>
                  </div>
                </div>
              );
            })}
            
            {/* Total Scope 3 */}
            <div className="flex justify-between items-center pt-2 border-t border-purple-300">
              <span className="text-purple-900 font-bold">Tổng Scope 3:</span>
              <span className="text-purple-900 font-bold">
                {form.scope3Emissions
                  .filter(e => e.emissionValue)
                  .reduce((sum, item) => sum + parseFloat(item.emissionValue || '0'), 0)
                  .toFixed(2)} tCO₂e
              </span>
            </div>
          </div>
        ) : (
          <p className="text-slate-600 text-sm">Chưa có dữ liệu Scope 3.</p>
        )}
      </div>

      

      {/* Info Box */}
      <div className="bg-emerald-100 border-l-4 border-emerald-600 p-4 rounded">
        <p className="text-emerald-900 text-sm font-medium">
          💡 <strong>Lưu ý:</strong> Dữ liệu Scope 1 và Scope 2 sẽ được tính toán tự động ở backend. Scope 3 sử dụng giá trị bạn đã tự nhập. Tất cả dữ liệu sẽ được lưu cùng lúc khi bạn nhấn "Lưu hoàn tất".
        </p>
      </div>
    </div>
  );
};

export default OverviewTab;
