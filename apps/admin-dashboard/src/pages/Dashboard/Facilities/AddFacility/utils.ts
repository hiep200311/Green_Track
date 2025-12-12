import { FacilityFormData, EmissionResults } from "./types";
import { ELECTRICITY_EF, WASTEWATER_EF } from "./constants";

/**
 * Calculate emission results from facility form data
 */
export const calculateEmissions = (form: FacilityFormData): EmissionResults => {
  // Scope 1: Fixed Combustion
  const fixed = form.fixedCombustion.reduce((acc, item) => 
    acc + (parseFloat(item.activityData) || 0) * (item.factor || 0), 0) / 1000;
  
  // Scope 1: Mobile Combustion
  const mobile = form.mobileCombustion.reduce((acc, item) => 
    acc + (parseFloat(item.activityData) || 0) * (item.factor || 0), 0) / 1000;
  
  // Scope 1: Fugitive Emissions
  const fugitive = form.fugitiveEmissions.reduce((acc, item) => 
    acc + ((parseFloat(item.topUpAmount) || 0) * (item.gwp || 0)), 0) / 1000;
  
  // Scope 1: Wastewater
  const wastewater = form.wastewater.reduce((acc, item) => 
    acc + ((parseFloat(item.val1) || 0) * (parseFloat(item.val2) || 0) * WASTEWATER_EF), 0) / 1000;
  
  // Scope 2: Electricity
  const electricity = form.electricity.reduce((acc, item) => 
    acc + (parseFloat(item.val1) || 0) * ELECTRICITY_EF, 0) / 1000;

  const scope1Total = fixed + mobile + fugitive + wastewater;
  const scope2Total = electricity;
  const scope3Total = 0; // TODO: Calculate from scope3Emissions
  const total = scope1Total + scope2Total + scope3Total;

  return { 
    fixed, 
    mobile, 
    fugitive, 
    wastewater, 
    scope1Total, 
    scope2Total, 
    scope3Total,
    total 
  };
};

/**
 * Validate if a tab has required data filled
 */
export const validateTab = (tab: string, form: FacilityFormData): boolean => {
  switch (tab) {
    case 'general':
      return !!(form.facilityName && form.address && form.capacity);
    case 'equipment':
      return form.machineList.length > 0;
    case 'scope1':
      return form.fixedCombustion.length > 0 || 
             form.mobileCombustion.length > 0 || 
             form.fugitiveEmissions.length > 0;
    case 'scope2':
      return form.electricity.some(item => parseFloat(item.val1) > 0);
    default:
      return true;
  }
};

/**
 * Format number with thousand separator
 */
export const formatNumber = (num: number, decimals: number = 2): string => {
  return num.toLocaleString('vi-VN', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  });
};

/**
 * Export facility data to JSON (for API call preparation)
 */
export const prepareFacilityDataForAPI = (form: FacilityFormData, results: EmissionResults) => {
  return {
    // Basic Info
    facilityInfo: {
      name: form.facilityName,
      capacity: form.capacity,
      address: form.address,
      businessLicense: form.businessLicense,
      landArea: form.landArea,
      projectLocation: form.projectLocation,
      workerCount: form.workerCount,
      designCapacity: form.designCapacity,
      initialCapital: form.initialCapital,
      boundaryMethod: form.boundaryMethod,
      reportBoundaryDescription: form.reportBoundaryDescription,
    },
    
    // Legal Representative
    legalRepresentative: {
      name: form.repName,
      dob: form.repDob,
      nationality: form.repNationality,
      title: form.repTitle,
      contactAddress: form.repContactAddress,
    },
    
    // Boundaries
    boundaries: {
      east: form.boundaryEast,
      west: form.boundaryWest,
      south: form.boundarySouth,
      north: form.boundaryNorth,
    },
    
    // Infrastructure
    infrastructure: form.infrastructureList,
    
    // Equipment
    equipment: {
      machines: form.machineList,
      productionDescription: form.productionDescription,
      // productionImage would need to be uploaded separately
    },
    
    // Emissions Data
    emissionsData: {
      scope1: {
        fixedCombustion: form.fixedCombustion,
        mobileCombustion: form.mobileCombustion,
        fugitiveEmissions: form.fugitiveEmissions,
        wastewater: form.wastewater,
      },
      scope2: {
        electricity: form.electricity,
      },
    },
    
    // Calculated Results
    emissionsResults: results,
    
    // Metadata
    metadata: {
      createdAt: new Date().toISOString(),
      reportingYear: new Date().getFullYear(),
    }
  };
};
