import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  companyEmissionCategoryService,
  CompanyEmissionCategory,
} from '@/services/company-emission-category.service';
import { useAuth } from '@/contexts/AuthContext';
import {
  AlertCircle,
  CheckCircle2,
  LayoutGrid,
  Zap,
  ShoppingBag,
  Globe2,
} from 'lucide-react';
import { toast } from 'sonner';
import LoadingScreen from '@/components/ui/loading-screen';
import { cn } from '@/lib/utils';

const OrganizationBoundariesTab = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CompanyEmissionCategory[]>([]);
  const [originalCategories, setOriginalCategories] = useState<
    CompanyEmissionCategory[]
  >([]);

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
        parseInt(user.companyId),
      );
      setCategories(data);
      setOriginalCategories(JSON.parse(JSON.stringify(data)));
    } catch (error: any) {
      console.error('Failed to load categories:', error);
      // If no categories exist, create defaults
      if (error.response?.status === 404 && user?.companyId) {
        try {
          const defaults =
            await companyEmissionCategoryService.initializeDefaultCategories(
              parseInt(user.companyId),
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
        if (
          categoryCode === '' &&
          cat.scope === 'SCOPE3' &&
          !cat.categoryCode
        ) {
          return { ...cat, isEnabled: !cat.isEnabled };
        }
        // For Scope 1 and 2, toggle by categoryCode
        if (cat.categoryCode === categoryCode) {
          return { ...cat, isEnabled: !cat.isEnabled };
        }
        return cat;
      }),
    );
  };

  const handleUpdate = async () => {
    if (!user?.companyId) return;

    const loadingToastId = toast.loading('Đang cập nhật...', {
      description: 'Hệ thống đang điều chỉnh ranh giới phát thải tổ chức.',
      className: 'rounded-2xl border-0 shadow-lg p-6 bg-white',
    });

    try {
      setLoading(true);
      const changedCategories = categories.filter((cat) => {
        const original = originalCategories.find((o) => {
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
          cat.categoryCode || '',
          cat.isEnabled,
        ),
      );

      await Promise.all(promises);
      setOriginalCategories(JSON.parse(JSON.stringify(categories)));

      toast.dismiss(loadingToastId);
      toast.success(
        <div className="flex flex-col gap-1 pr-2">
          <h4 className="text-[13px] font-black text-slate-900 uppercase tracking-tight leading-none">
            Thiết lập thành công
          </h4>
          <p className="text-[11px] font-medium text-slate-500 leading-relaxed">
            Ranh giới phát thải đã được cấu hình lại.
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
              {new Date().toLocaleTimeString('vi-VN')}
            </span>
          </div>
        </div>,
        {
          icon: (
            <div className="w-11 h-11 bg-emerald-50 rounded-[1.25rem] flex items-center justify-center border border-emerald-100/30 shadow-sm animate-in zoom-in duration-500 shrink-0">
              <CheckCircle2
                className="text-emerald-600"
                size={22}
                strokeWidth={2.5}
              />
            </div>
          ),
          description: '',
        },
      );
    } catch (error) {
      console.error('Failed to update categories:', error);
      toast.dismiss(loadingToastId);
      toast.error('Lỗi cấu hình', {
        description: 'Phát hiện lỗi không xác định khi cập nhật ranh giới.',
        icon: (
          <div className="w-10 h-10 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100/30 shadow-sm">
            <AlertCircle size={18} className="text-rose-500" />
          </div>
        ),
      });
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

  const getCategoryLabel = (
    code: string | null,
  ): { title: string; description: string } => {
    const labels: Record<string, { title: string; description: string }> = {
      S1_STATIONARY: {
        title: 'Đốt cháy cố định',
        description:
          'Phát thải từ đốt cháy nhiên liệu tại nguồn cố định (lò hơi, máy phát điện...)',
      },
      S1_MOBILE: {
        title: 'Đốt cháy di động',
        description:
          'Phát thải từ phương tiện vận tải do doanh nghiệp sở hữu hoặc kiểm soát',
      },
      S1_FUGITIVE: {
        title: 'Rò rỉ môi chất lạnh',
        description:
          'Phát thải phát tán từ rò rỉ môi chất làm lạnh trong hệ thống điều hòa không khí',
      },
      S1_REFRIGERANT: {
        title: 'Rò rỉ môi chất lạnh',
        description:
          'Phát thải phát tán từ rò rỉ môi chất làm lạnh trong hệ thống điều hòa không khí',
      },
      S1_WASTEWATER: {
        title: 'Xử lý nước thải',
        description:
          'Phát thải từ quá trình xử lý nước thải sinh hoạt tại cơ sở',
      },
      S2_ELECTRICITY: {
        title: 'Điện năng mua vào',
        description:
          'Phát thải gián tiếp từ việc tiêu thụ điện năng mua từ lưới điện quốc gia',
      },
      S3_INDIRECT: {
        title: 'Phát thải gián tiếp khác',
        description:
          'Các phát thải gián tiếp khác không thuộc Scope 1 và Scope 2 (vận tải, nguyên vật liệu...)',
      },
    };
    if (!code)
      return {
        title: 'Nguồn phát thải chưa phân loại',
        description:
          'Nguồn phát thải này hiện chưa được gắn mã định danh chính thức.',
      };
    return labels[code] || { title: code, description: '' };
  };

  const hasChanges =
    JSON.stringify(categories) !== JSON.stringify(originalCategories);

  const renderScopeBlock = (
    title: string,
    subtitle: string,
    icon: any,
    color: string,
    categoriesList: CompanyEmissionCategory[],
  ) => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-4 space-y-3">
        <div
          className={cn(
            'inline-flex items-center gap-2 px-3 py-1 rounded-lg',
            color.replace('text-', 'bg-').replace('600', '100'),
          )}
        >
          <span
            className={cn(
              'text-[9px] font-black uppercase tracking-widest',
              color,
            )}
          >
            Hệ thống kiểm soát
          </span>
        </div>
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight leading-tight">
          {title}
        </h3>
        <p className="text-xs text-slate-400 font-medium leading-relaxed">
          {subtitle}
        </p>
      </div>

      <div className="lg:col-span-8 space-y-4">
        {categoriesList.map((cat) => {
          const label = getCategoryLabel(cat.categoryCode);
          return (
            <div
              key={cat.id || Math.random().toString()}
              className={cn(
                'group flex items-center justify-between p-5 rounded-2xl border transition-all duration-300',
                cat.isEnabled
                  ? 'bg-white border-slate-100 shadow-sm'
                  : 'bg-slate-50/50 border-transparent grayscale opacity-60',
              )}
            >
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm',
                    cat.isEnabled
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-200',
                  )}
                >
                  {icon === Zap ? (
                    <Zap className="h-4 w-4" />
                  ) : icon === ShoppingBag ? (
                    <ShoppingBag className="h-4 w-4" />
                  ) : (
                    <LayoutGrid className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <Label className="text-sm font-black text-slate-900 uppercase tracking-tight leading-none mb-1 block cursor-pointer">
                    {label.title}
                  </Label>
                  <p className="text-[10px] text-slate-400 font-medium line-clamp-1">
                    {label.description}
                  </p>
                </div>
              </div>
              <Switch
                checked={cat.isEnabled}
                onCheckedChange={() => toggleCategory(cat.categoryCode ?? '')}
                className="data-[state=checked]:bg-slate-900"
              />
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      <div className="flex items-center gap-4 p-6 bg-slate-50/50 rounded-3xl border border-slate-100/50">
        <div className="p-3 bg-white rounded-2xl shadow-sm text-slate-400">
          <Globe2 className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
            Thiết lập ranh giới
          </p>
          <p className="text-sm font-bold text-slate-900">
            Xác định các nguồn phát thải được tính toán vào hồ sơ khí nhà kính
          </p>
        </div>
      </div>

      {renderScopeBlock(
        'Phạm vi 1: Trực tiếp',
        'Nguồn phát thải trực tiếp từ các hoạt động thuộc quyền kiểm soát của doanh nghiệp.',
        LayoutGrid,
        'text-rose-600',
        scope1Categories,
      )}

      <div className="h-px bg-slate-50" />

      {renderScopeBlock(
        'Phạm vi 2: Gián tiếp',
        'Phát thải phát sinh từ quá trình sản xuất điện năng, nhiệt năng mà doanh nghiệp mua vào để sử dụng.',
        Zap,
        'text-violet-600',
        scope2Categories,
      )}

      <div className="h-px bg-slate-50" />

      {scope3Category &&
        renderScopeBlock(
          'Phạm vi 3: Chuỗi giá trị',
          'Các nguồn phát thải khác phát sinh trong toàn bộ chuỗi giá trị thượng nguồn và hạ nguồn của doanh nghiệp.',
          ShoppingBag,
          'text-sky-600',
          [scope3Category],
        )}

      <div className="flex flex-col sm:flex-row justify-end gap-3 pt-10 border-t border-slate-50">
        <Button
          variant="ghost"
          className="h-12 px-8 font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-900 transition-colors"
          onClick={handleCancel}
          disabled={!hasChanges}
        >
          Khôi phục mặc định
        </Button>
        <Button
          className="bg-slate-900 hover:bg-black text-white h-12 px-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-slate-200 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-30"
          onClick={handleUpdate}
          disabled={!hasChanges}
        >
          Áp dụng cấu hình
        </Button>
      </div>
    </div>
  );
};

export default OrganizationBoundariesTab;
