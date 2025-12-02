import React from 'react';

export const ReportTableOfContents: React.FC = () => {
  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold text-center uppercase mb-8">MỤC LỤC</h2>
      <div className="space-y-2 text-base">
        <div className="flex justify-between font-bold">
          <span>1. THÔNG TIN CƠ SỞ THỰC HIỆN KIỂM KÊ KHÍ NHÀ KÍNH</span>
          <span>1</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>
            2. THÔNG TIN VỀ HOẠT ĐỘNG SẢN XUẤT KINH DOANH VÀ SỐ LIỆU HOẠT ĐỘNG
            CỦA CƠ SỞ
          </span>
          <span>2</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>2.1. Ranh giới phạm vi hoạt động của cơ sở</span>
          <span>2</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>2.2. Cơ sở hạ tầng, công nghệ và hoạt động của cơ sở</span>
          <span>3</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>2.3. Các nguồn phát thải, bể hấp thụ khí nhà kính</span>
          <span>4</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>
            2.4. Hệ thống thông tin, dữ liệu về phát thải khí nhà kính
          </span>
          <span>5</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>3. KẾT QUẢ THỰC HIỆN KIỂM KÊ KHÍ NHÀ KÍNH CỦA CƠ SỞ</span>
          <span>6</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>3.1. Định lượng phát thải khí nhà kính của cơ sở</span>
          <span>6</span>
        </div>
        <div className="flex justify-between pl-8">
          <span>3.1.1. Nguồn đốt cố định và nguồn đốt di động</span>
          <span>6</span>
        </div>
        <div className="flex justify-between pl-8">
          <span>3.1.2. Hệ thống xử lý nước thải</span>
          <span>7</span>
        </div>
        <div className="flex justify-between pl-8">
          <span>3.1.3. Điện mua</span>
          <span>8</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>3.2. Kết quả tổng hợp kiểm kê khí nhà kính của cơ sở</span>
          <span>9</span>
        </div>
        <div className="flex justify-between pl-4">
          <span>3.3. Độ tin cậy, tính đầy đủ, độ không chắc chắn</span>
          <span>10</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>4. TÀI LIỆU THAM KHẢO</span>
          <span>11</span>
        </div>
      </div>
    </div>
  );
};
