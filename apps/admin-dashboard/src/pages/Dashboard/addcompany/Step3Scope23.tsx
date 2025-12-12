import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "../../../components/ui/label";

interface StepProps {
  next: () => void;
  prev: () => void;
}

const Step3Scope23: React.FC<StepProps> = ({ next, prev }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-2xl font-bold mb-6">3. Phạm vi 2 & 3 – Nguồn khí thải gián tiếp</h2>

      <div className="space-y-4">
        <div>
          <Label>Điện tiêu thụ (kWh)</Label>
          <Input placeholder="Nhập số liệu" />
        </div>

        <div>
          <Label>Nước tiêu thụ (m³)</Label>
          <Input placeholder="Nhập số liệu" />
        </div>

        <div>
          <Label>Khí thải gián tiếp (kg CO₂)</Label>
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

export default Step3Scope23;
