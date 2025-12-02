import React from 'react';

interface ReportTitlePageProps {
  selectedYear: string;
  facilityName: string;
}

export const ReportTitlePage: React.FC<ReportTitlePageProps> = ({
  selectedYear,
  facilityName,
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[900px] text-center mb-8">
      <div className="mb-12">
        <h1 className="text-2xl font-bold uppercase mb-2">
          CÔNG TY CỔ PHẦN GREEN TRACK VIỆT NAM
        </h1>
        <div className="w-32 h-1 bg-black mx-auto"></div>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        <h1 className="text-4xl font-bold uppercase mb-8 leading-tight">
          BÁO CÁO KIỂM KÊ KHÍ NHÀ KÍNH
          <br />
          NĂM {selectedYear}
        </h1>
        <h2 className="text-2xl font-bold uppercase text-gray-700">
          {facilityName}
        </h2>
      </div>

      <div className="mt-12 text-lg">
        <p className="font-bold">Hà Nội, {new Date().getFullYear()}</p>
      </div>
    </div>
  );
};
