import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { companyEmissionCategoryService, CompanyEmissionCategory } from '@/services/company-emission-category.service';
import { useAuth } from '@/contexts/AuthContext';
import LoadingScreen from '@/components/ui/loading-screen';

const OrganizationBoundariesTab = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CompanyEmissionCategory[]>([]);
  const [originalCategories, setOriginalCategories] = useState<CompanyEmissionCategory[]>([]);

  useEffect(() => {
    if (user?.companyId) {
      loadCategories();
    }
  }, [user?.companyId]);

  const loadCategories = async () => {
    if (!user?.companyId) return;
    
    try {
      setLoading(true);
      const data = await companyEmissionCategoryService.getCompanyCategories(
        parseInt(user.companyId)
      );
      setCategories(data);
      setOriginalCategories(JSON.parse(JSON.stringify(data)));
    } catch (error: any) {
      console.error('Failed to load categories:', error);
      // If no categories exist, create defaults
      if (error.response?.status === 404 && user?.companyId) {
        try {
          const defaults = await companyEmissionCategoryService.initializeDefaultCategories(
            parseInt(user.companyId)
          );
          setCategories(defaults);
          setOriginalCategories(JSON.parse(JSON.stringify(defaults)));
        } catch (initError) {
          console.error('Failed to initialize categories:', initError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryCode: string) => {
    setCategories(
      categories.map((cat) => {
        // For Scope 3 (no categoryCode), toggle by scope only
        if (categoryCode === '' && cat.scope === 'SCOPE3' && !cat.categoryCode) {
          return { ...cat, isEnabled: !cat.isEnabled };
        }
        // For Scope 1 and 2, toggle by categoryCode
        if (cat.categoryCode === categoryCode) {
          return { ...cat, isEnabled: !cat.isEnabled };
        }
        return cat;
      })
    );
  };

  const handleUpdate = async () => {
    if (!user?.companyId) return;
    
    try {
      setLoading(true);
      const changedCategories = categories.filter((cat) => {
        const original = originalCategories.find((o) => {
          // Match by categoryCode if it exists, otherwise by scope (for SCOPE3)
          if (cat.categoryCode) {
            return o.categoryCode === cat.categoryCode;
          }
          return o.scope === cat.scope && !o.categoryCode;
        });
        return original && cat.isEnabled !== original.isEnabled;
      });

      const promises = changedCategories.map((cat) =>
        companyEmissionCategoryService.updateCompanyCategory(
          parseInt(user.companyId!),
          cat.categoryCode || '', // Empty string for Scope 3
          cat.isEnabled
        )
      );

      await Promise.all(promises);
      setOriginalCategories(JSON.parse(JSON.stringify(categories)));
      alert('Cập nhật thành công!');
    } catch (error) {
      console.error('Failed to update categories:', error);
      alert('Lỗi khi cập nhật!');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setCategories(JSON.parse(JSON.stringify(originalCategories)));
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const scope1Categories = categories.filter((c) => c.scope === 'SCOPE1');
  const scope2Categories = categories.filter((c) => c.scope === 'SCOPE2');
  const scope3Category = categories.find((c) => c.scope === 'SCOPE3');

  const getCategoryLabel = (code: string | null): { title: string; description: string } => {
    const labels: Record<string, { title: string; description: string }> = {
      S1_STATIONARY: {
        title: 'Đốt cháy cố định',
        description: 'Phát thải từ đốt cháy nhiên liệu tại nguồn cố định (lò hơi, máy phát điện...)',
      },
      S1_MOBILE: {
        title: 'Đốt cháy di động',
        description: 'Phát thải từ phương tiện vận tải do doanh nghiệp sở hữu hoặc kiểm soát',
      },
      S1_FUGITIVE: {
        title: 'Rò rỉ môi chất lạnh',
        description: 'Phát thải phát tán từ rò rỉ môi chất làm lạnh trong hệ thống điều hòa không khí',
      },
      S1_REFRIGERANT: {
        title: 'Rò rỉ môi chất lạnh',
        description: 'Phát thải phát tán từ rò rỉ môi chất làm lạnh trong hệ thống điều hòa không khí',
      },
      S1_WASTEWATER: {
        title: 'Xử lý nước thải',
        description: 'Phát thải từ quá trình xử lý nước thải sinh hoạt tại cơ sở',
      },
      S2_ELECTRICITY: {
        title: 'Điện năng mua vào',
        description: 'Phát thải gián tiếp từ việc tiêu thụ điện năng mua từ lưới điện quốc gia',
      },
      S3_INDIRECT: {
        title: 'Phát thải gián tiếp khác',
        description: 'Các phát thải gián tiếp khác không thuộc Scope 1 và Scope 2 (vận tải, nguyên vật liệu...)',
      },
    };
    return labels[code] || { title: code, description: '' };
  };

  const hasChanges = JSON.stringify(categories) !== JSON.stringify(originalCategories);

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="text-xs sm:text-sm text-muted-foreground">
        Lựa chọn các nguồn phát thải liên quan đến hoạt động của doanh nghiệp.
        Các nguồn bị tắt sẽ không hiển thị trong form nhập liệu cơ sở.
      </div>

      {/* Scope 1 */}
      <Card>
        <CardContent className="p-4 md:p-6 space-y-4 md:space-y-6">
          <h3 className="text-orange-500 font-medium text-sm md:text-base">Phạm vi 1 - Phát thải trực tiếp</h3>

          <div className="space-y-4 md:space-y-6">
            {scope1Categories.map((cat) => {
              const label = getCategoryLabel(cat.categoryCode);
              return (
                <div key={cat.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <Label className="text-sm md:text-base font-medium">{label.title}</Label>
                    <p className="text-xs sm:text-sm text-muted-foreground">{label.description}</p>
                  </div>
                  <Switch
                    checked={cat.isEnabled}
                    onCheckedChange={() => toggleCategory(cat.categoryCode ?? '')}
                    className="self-start sm:self-center"
                  />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Scope 2 */}
      <Card>
        <CardContent className="p-4 md:p-6 space-y-4 md:space-y-6">
          <h3 className="text-purple-500 font-medium text-sm md:text-base">Phạm vi 2 - Phát thải gián tiếp từ điện</h3>

          <div className="space-y-4 md:space-y-6">
            {scope2Categories.map((cat) => {
              const label = getCategoryLabel(cat.categoryCode);
              return (
                <div key={cat.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <Label className="text-sm md:text-base font-medium">{label.title}</Label>
                    <p className="text-xs sm:text-sm text-muted-foreground">{label.description}</p>
                  </div>
                  <Switch
                    checked={cat.isEnabled}
                    onCheckedChange={() => toggleCategory(cat.categoryCode ?? '')}
                    className="self-start sm:self-center"
                  />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Scope 3 */}
      <Card>
        <CardContent className="p-4 md:p-6 space-y-4 md:space-y-6">
          <h3 className="text-purple-600 font-medium text-sm md:text-base">Phạm vi 3 - Phát thải gián tiếp khác</h3>
          <div className="space-y-4 md:space-y-6">
            {scope3Category && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <Label className="text-sm md:text-base font-medium">Phát thải gián tiếp khác</Label>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Các phát thải gián tiếp khác không thuộc Scope 1 và Scope 2 (vận tải, nguyên vật liệu...)
                  </p>
                </div>
                <Switch
                  checked={scope3Category.isEnabled}
                  onCheckedChange={() => toggleCategory('')}
                  className="self-start sm:self-center"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
        <Button
          variant="ghost"
          onClick={handleCancel}
          disabled={!hasChanges}
          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 w-full sm:w-auto"
        >
          Hủy
        </Button>
        <Button
          className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
          onClick={handleUpdate}
          disabled={!hasChanges}
        >
          Cập nhật
        </Button>
      </div>
    </div>
  );
};

export default OrganizationBoundariesTab;
