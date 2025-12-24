import React from 'react';
import { Flame } from 'lucide-react';
import { FacilityFormData } from './types';
import { SectionCard } from './components/SectionCard';
import { FixedCombustion } from './components/FixedCombustion';
import { MobileCombustion } from './components/MobileCombustion';
import { FugitiveEmission } from './components/FugitiveEmission';
import { Wastewater } from './components/Wastewater';

interface Scope1TabProps {
  form: FacilityFormData;
  setForm: React.Dispatch<React.SetStateAction<FacilityFormData>>;
  enabledCategories?: string[];
  errors?: Record<string, string>;
  onValidate?: (field: string) => void;
  // These props are less used now but kept for compatibility/if needed by other parts not refactored yet,
  // though for Scope1Tab we are moving to direct setForm
  onDeepChange?: any;
  onAddRow?: any;
  onRemoveRow?: any;
}

const Scope1Tab: React.FC<Scope1TabProps> = ({
  form,
  setForm,
  enabledCategories = [],
  errors = {},
  onValidate,
  onDeepChange,
}) => {
  const isCategoryEnabled = (code: string) => enabledCategories.includes(code);

  return (
    <div>
      <SectionCard
        title="Scope 1 - Phát thải trực tiếp"
        subtitle="Nguồn phát thải từ quá trình đốt nhiên liệu, rò rỉ và xử lý chất thải"
        icon={Flame}
      >
        {/* NGUỒN CỐ ĐỊNH */}
        {isCategoryEnabled('S1_STATIONARY') && (
          <FixedCombustion
            items={form.fixedCombustion}
            onChange={(newItems) =>
              setForm((prev) => ({ ...prev, fixedCombustion: newItems }))
            }
            errors={errors}
            onValidate={onValidate}
            path="fixedCombustion"
          />
        )}

        {/* NGUỒN DI ĐỘNG */}
        {isCategoryEnabled('S1_MOBILE') && (
          <MobileCombustion
            items={form.mobileCombustion}
            onChange={(newItems) =>
              setForm((prev) => ({ ...prev, mobileCombustion: newItems }))
            }
            errors={errors}
            onValidate={onValidate}
            path="mobileCombustion"
          />
        )}

        {/* PHÂN TÁN / RÒ RỈ */}
        {isCategoryEnabled('S1_FUGITIVE') && (
          <FugitiveEmission
            items={form.fugitiveEmissions}
            onChange={(newItems) =>
              setForm((prev) => ({ ...prev, fugitiveEmissions: newItems }))
            }
            errors={errors}
            onValidate={onValidate}
            path="fugitiveEmissions"
          />
        )}

        {/* XỬ LÝ NƯỚC THẢI */}
        {isCategoryEnabled('S1_WASTEWATER') && (
          <Wastewater
            items={form.wastewater}
            onChange={(newItems) =>
              setForm((prev) => ({ ...prev, wastewater: newItems }))
            }
            errors={errors}
            onValidate={onValidate}
            path="wastewater"
            onItemChange={(idx, field, val) =>
              onDeepChange && onDeepChange('wastewater', idx, field, val)
            }
          />
        )}
      </SectionCard>
    </div>
  );
};

export default Scope1Tab;
