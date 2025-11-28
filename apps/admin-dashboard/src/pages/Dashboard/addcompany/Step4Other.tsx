import React from "react";
import { Button } from "@/components/ui/button";

interface StepProps {
  prev: () => void;
  submit: () => void;
}

const Step4Other: React.FC<StepProps> = ({ prev, submit }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-2xl font-bold mb-6">4. Thông tin khác</h2>

      {/* Đã gỡ bỏ Textarea ghi chú */}
      <div className="text-slate-500 text-sm py-4 italic">
          Không có thông tin bổ sung cần nhập.
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prev}>Quay lại</Button>
        <Button onClick={submit}>Hoàn tất</Button>
      </div>
    </div>
  );
};

export default Step4Other;