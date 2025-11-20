import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "../../../components/ui/label";

interface StepProps {
  next: () => void;
  prev: () => void;
}

const Step2Scope1: React.FC<StepProps> = ({ next, prev }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-2xl font-bold mb-6">2. Phạm vi 1 – Nguồn khí thải trực tiếp</h2>

      <div className="space-y-4">
        <div>
          <Label>Tiêu thụ nhiên liệu (Lít)</Label>
          <Input placeholder="Nhập số liệu" />
        </div>

        <div>
          <Label>Khí thải CO₂ trực tiếp (kg)</Label>
          <Input placeholder="Nhập số liệu" />
        </div>
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prev}>Quay lại</Button>
        <Button onClick={next}>Tiếp theo</Button>
      </div>
    </div>
  );
};

export default Step2Scope1;
