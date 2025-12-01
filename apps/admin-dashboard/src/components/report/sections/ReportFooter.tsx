import React from 'react';
import { ReportData } from '@/mocks/reportData';

interface ReportFooterProps {
  data: ReportData['facilityInfo'];
}

export const ReportFooter: React.FC<ReportFooterProps> = ({ data }) => {
  return (
    <div className="mt-12 pt-8 border-t border-black flex justify-between text-sm">
      <div className="text-center w-1/2">
        <p className="font-bold mb-16">NGƯỜI LẬP BÁO CÁO</p>
        <p>{data.name}</p>
      </div>
      <div className="text-center w-1/2">
        <p className="font-bold mb-16">GIÁM ĐỐC</p>
        <p>{data.representative}</p>
      </div>
    </div>
  );
};
