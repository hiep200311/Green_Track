import React from 'react';

export const StandardReportTableOfContents: React.FC = () => {
  return (
    <div className="mb-12 font-sans">
      <h2 className="text-2xl font-bold text-center uppercase mb-8 text-slate-900">
        MỤC LỤC
      </h2>
      <div className="space-y-2 text-base text-slate-900">
        <div className="flex justify-between font-bold">
          <span>CHƯƠNG 1: THÔNG TIN CHUNG</span>
          <span>1</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>CHƯƠNG 2: PHẠM VI VÀ RANH GIỚI</span>
          <span>2</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>CHƯƠNG 3: KẾT QUẢ KIỂM KÊ KHÍ NHÀ KÍNH</span>
          <span>3</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>3.1. Phát thải trực tiếp (Phạm vi 1)</span>
          <span>3</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>3.2. Phát thải gián tiếp (Phạm vi 2)</span>
          <span>4</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>3.3. Tổng hợp kết quả</span>
          <span>5</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>CHƯƠNG 4: KẾT LUẬN & ĐÁNH GIÁ</span>
          <span>6</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>TÀI LIỆU THAM KHẢO</span>
          <span>7</span>
        </div>
      </div>
    </div>
  );
};
