import { companyEmissionCategoryService, CompanyEmissionCategory } from './company-emission-category.service';

let cachedCategories: CompanyEmissionCategory[] | null = null;
let cacheCompanyId: number | null = null;

export const emissionCategoryHelper = {
  /**
   * Check if Scope 3 is enabled for a company
   */
  async isScope3Enabled(companyId: number): Promise<boolean> {
    try {
      // Use cached data if available for same company
      if (cacheCompanyId === companyId && cachedCategories) {
        const scope3 = cachedCategories.find(cat => cat.scope === 'SCOPE3' && !cat.categoryCode);
        return scope3?.isEnabled ?? true; // Default to true if not found
      }

      // Fetch fresh data
      const categories = await companyEmissionCategoryService.getCompanyCategories(companyId);
      cachedCategories = categories;
      cacheCompanyId = companyId;

      const scope3 = categories.find(cat => cat.scope === 'SCOPE3' && !cat.categoryCode);
      return scope3?.isEnabled ?? true; // Default to true if not found
    } catch (error) {
      console.error('Failed to check Scope 3 status:', error);
      return true; // Default to enabled on error
    }
  },

  /**
   * Check if a specific emission category is enabled
   */
  async isCategoryEnabled(companyId: number, categoryCode: string): Promise<boolean> {
    try {
      if (cacheCompanyId === companyId && cachedCategories) {
        const category = cachedCategories.find(cat => cat.categoryCode === categoryCode);
        return category?.isEnabled ?? true;
      }

      const categories = await companyEmissionCategoryService.getCompanyCategories(companyId);
      cachedCategories = categories;
      cacheCompanyId = companyId;

      const category = categories.find(cat => cat.categoryCode === categoryCode);
      return category?.isEnabled ?? true;
    } catch (error) {
      console.error(`Failed to check category ${categoryCode} status:`, error);
      return true;
    }
  },

  /**
   * Clear the cache (call this when categories are updated)
   */
  clearCache() {
    cachedCategories = null;
    cacheCompanyId = null;
  }
};
