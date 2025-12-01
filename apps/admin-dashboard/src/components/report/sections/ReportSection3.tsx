import React from 'react';
import { ReportData } from '@/mocks/reportData';

interface ReportSection3Props {
  data: ReportData['inventoryResults'];
}

export const ReportSection3: React.FC<ReportSection3Props> = ({ data }) => {
  return (
    <section className="mb-8">
      <h3 className="text-lg font-bold uppercase mb-4">
        3. KẾT QUẢ THỰC HIỆN KIỂM KÊ KHÍ NHÀ KÍNH CỦA CƠ SỞ
      </h3>

      <div className="mb-6">
        <h4 className="text-md font-bold mb-2">
          3.1. Định lượng phát thải khí nhà kính của cơ sở
        </h4>

        <div className="mb-4 no-page-break">
          <h5 className="font-bold italic mb-2">
            3.1.1. Nguồn đốt cố định và nguồn đốt di động
          </h5>
          <p className="mb-2">Bảng tổng hợp phát thải từ nguồn đốt cố định:</p>
          <table>
            <thead>
              <tr>
                <th>Loại nhiên liệu</th>
                <th>Lượng tiêu thụ</th>
                <th>Đơn vị</th>
                <th>Phát thải (tCO2e)</th>
              </tr>
            </thead>
            <tbody>
              {data.stationary.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.fuel}</td>
                  <td className="text-right">
                    {item.amount.toLocaleString('vi-VN')}
                  </td>
                  <td className="text-center">{item.unit}</td>
                  <td className="text-right">
                    {item.emission.toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mb-2 mt-4">
            Bảng tổng hợp phát thải từ nguồn đốt di động:
          </p>
          <table>
            <thead>
              <tr>
                <th>Loại nhiên liệu</th>
                <th>Lượng tiêu thụ</th>
                <th>Đơn vị</th>
                <th>Phát thải (tCO2e)</th>
              </tr>
            </thead>
            <tbody>
              {data.mobile.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.fuel}</td>
                  <td className="text-right">
                    {item.amount.toLocaleString('vi-VN')}
                  </td>
                  <td className="text-center">{item.unit}</td>
                  <td className="text-right">
                    {item.emission.toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mb-4 no-page-break">
          <h5 className="font-bold italic mb-2">
            3.1.2. Hệ thống xử lý nước thải
          </h5>
          <p className="mb-2">Phát thải từ xử lý nước thải:</p>
          <table>
            <thead>
              <tr>
                <th>Tháng</th>
                <th>Lượng nước thải (m3)</th>
                <th>Phát thải (tCO2e)</th>
              </tr>
            </thead>
            <tbody>
              {data.wastewater.map((item, idx) => (
                <tr key={idx}>
                  <td className="text-center">{item.month}</td>
                  <td className="text-right">
                    {item.volume.toLocaleString('vi-VN')}
                  </td>
                  <td className="text-right">
                    {item.emission.toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mb-4 no-page-break">
          <h5 className="font-bold italic mb-2">3.1.3. Điện mua</h5>
          <p className="mb-2">Phát thải từ tiêu thụ điện lưới (Scope 2):</p>
          <table>
            <thead>
              <tr>
                <th>Tháng</th>
                <th>Điện năng tiêu thụ (kWh)</th>
                <th>Phát thải (tCO2e)</th>
              </tr>
            </thead>
            <tbody>
              {data.electricity.map((item, idx) => (
                <tr key={idx}>
                  <td className="text-center">{item.month}</td>
                  <td className="text-right">
                    {item.amount.toLocaleString('vi-VN')}
                  </td>
                  <td className="text-right">
                    {item.emission.toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mb-6 no-page-break">
        <h4 className="text-md font-bold mb-2">
          3.2. Kết quả tổng hợp kiểm kê khí nhà kính của cơ sở
        </h4>
        <table className="w-full">
          <thead>
            <tr>
              <th>Phạm vi</th>
              <th>Nguồn phát thải</th>
              <th>Tổng phát thải (tCO2e)</th>
              <th>Tỷ trọng (%)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td rowSpan={3} className="text-center align-middle font-bold">
                Phạm vi 1
              </td>
              <td>Đốt nhiên liệu tĩnh</td>
              <td className="text-right">19.2</td>
              <td className="text-right">5.2%</td>
            </tr>
            <tr>
              <td>Đốt nhiên liệu di động</td>
              <td className="text-right">49.0</td>
              <td className="text-right">13.3%</td>
            </tr>
            <tr>
              <td>Rò rỉ & Xử lý nước thải</td>
              <td className="text-right">0.8</td>
              <td className="text-right">0.2%</td>
            </tr>
            <tr className="bg-gray-100 font-bold">
              <td colSpan={2} className="text-center">
                Tổng Phạm vi 1
              </td>
              <td className="text-right">69.0</td>
              <td className="text-right">18.7%</td>
            </tr>
            <tr>
              <td className="text-center align-middle font-bold">Phạm vi 2</td>
              <td>Tiêu thụ điện</td>
              <td className="text-right">300.5</td>
              <td className="text-right">81.3%</td>
            </tr>
            <tr className="bg-green-50 font-bold text-green-800">
              <td colSpan={2} className="text-center uppercase">
                Tổng cộng
              </td>
              <td className="text-right">369.5</td>
              <td className="text-right">100%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mb-6 no-page-break">
        <h4 className="text-md font-bold mb-2">
          3.3. Độ tin cậy, tính đầy đủ, độ không chắc chắn của thông tin
        </h4>
        <div className="pl-4">
          <h5 className="font-bold text-sm mb-1">3.3.1. Độ tin cậy</h5>
          <p className="text-justify mb-2 text-sm">
            Dữ liệu được thu thập từ các nguồn chính thống (hóa đơn, đồng hồ đo)
            và được kiểm tra chéo. Hệ số phát thải được sử dụng từ các nguồn uy
            tín (IPCC, Lưới điện Việt Nam).
          </p>
          <h5 className="font-bold text-sm mb-1">3.3.2. Tính đầy đủ</h5>
          <p className="text-justify mb-2 text-sm">
            Báo cáo đã bao gồm đầy đủ các nguồn phát thải trọng yếu trong ranh
            giới hoạt động của cơ sở.
          </p>
          <h5 className="font-bold text-sm mb-1">3.3.3. Độ không chắc chắn</h5>
          <p className="text-justify text-sm">
            Độ không chắc chắn chủ yếu đến từ sai số của thiết bị đo lường và sự
            biến động của hệ số phát thải lưới điện. Ước tính độ không chắc chắn
            tổng hợp là ±5%.
          </p>
        </div>
      </div>
    </section>
  );
};
