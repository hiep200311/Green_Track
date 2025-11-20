import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "../../../components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Step1Props {
  next: () => void;
}

const Step1BasicInfo: React.FC<Step1Props> = ({ next }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6 w-full">
      <h2 className="text-2xl font-bold mb-6">1. Thông tin cơ bản</h2>

      <div className="grid grid-cols-2 gap-5">
        <div>
          <Label>Tên công ty</Label>
          <Input placeholder="VD: VDS" />
        </div>

        <div>
          <Label>Lĩnh vực</Label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Chọn lĩnh vực" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="it">IT Services</SelectItem>
              <SelectItem value="os">Other Services</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Quốc gia</Label>
          <Input placeholder="Ví dụ: Việt Nam" />
        </div>

        <div>
          <Label>Bang/Tỉnh</Label>
          <Input placeholder="Ví dụ: Hà Nội" />
        </div>

        <div className="col-span-2">
          <Label>Thành phố / Thị trấn</Label>
          <Input placeholder="Ví dụ: Hoàn Kiếm" />
        </div>

        <div className="col-span-2">
          <Label>Địa chỉ</Label>
          <Input placeholder="Nhập địa chỉ" />
        </div>

        <div>
          <Label>Vĩ tuyến</Label>
          <Input placeholder="64" />
        </div>

        <div>
          <Label>Kinh tuyến</Label>
          <Input placeholder="49" />
        </div>

        <div className="col-span-2">
          <Label>Mã bưu chính</Label>
          <Input placeholder="700000" />
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <Button onClick={next}>Tiếp theo</Button>
      </div>
    </div>
  );
};

export default Step1BasicInfo;
