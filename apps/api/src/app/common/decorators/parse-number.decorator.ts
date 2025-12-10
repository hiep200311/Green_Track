import { Transform } from 'class-transformer';

/**
 * Decorator để parse số từ string sang number
 * Hỗ trợ cả định dạng Việt Nam (1.027.800) và quốc tế (1,027,800)
 * 
 * Ví dụ:
 * - "1.027.800" -> 1027800
 * - "1,027,800" -> 1027800
 * - "1027800" -> 1027800
 * - "1.5" -> 1.5 (giữ nguyên số thập phân nếu chỉ có 1 dấu)
 */
export function ParseNumber() {
  return Transform(({ value }) => {
    if (value === null || value === undefined || value === '') {
      return value;
    }

    // Nếu đã là number, return luôn
    if (typeof value === 'number') {
      return value;
    }

    // Convert sang string để xử lý
    const strValue = String(value).trim();

    // Đếm số lượng dấu . và dấu ,
    const dotCount = (strValue.match(/\./g) || []).length;
    const commaCount = (strValue.match(/,/g) || []).length;

    // Case 1: Nhiều dấu . -> đây là dấu phân cách hàng nghìn (VN format: 1.027.800)
    // Loại bỏ tất cả dấu .
    if (dotCount > 1) {
      return parseFloat(strValue.replace(/\./g, ''));
    }

    // Case 2: Nhiều dấu , -> đây là dấu phân cách hàng nghìn (US format: 1,027,800)
    // Loại bỏ tất cả dấu ,
    if (commaCount > 1) {
      return parseFloat(strValue.replace(/,/g, ''));
    }

    // Case 3: Có cả dấu . và dấu , -> xác định cái nào là phân cách, cái nào là thập phân
    if (dotCount === 1 && commaCount === 1) {
      // Nếu dấu . đứng trước dấu , -> dấu . là phân cách, dấu , là thập phân (1.027,8)
      if (strValue.indexOf('.') < strValue.indexOf(',')) {
        return parseFloat(strValue.replace(/\./g, '').replace(',', '.'));
      }
      // Ngược lại -> dấu , là phân cách, dấu . là thập phân (1,027.8)
      return parseFloat(strValue.replace(/,/g, ''));
    }

    // Case 4: Chỉ có 1 dấu . và không có dấu ,
    if (dotCount === 1 && commaCount === 0) {
      // Kiểm tra vị trí của dấu . để xác định là thập phân hay phân cách
      const dotIndex = strValue.indexOf('.');
      const afterDot = strValue.substring(dotIndex + 1);
      
      // Nếu sau dấu . có đúng 3 chữ số và là số cuối cùng -> có thể là phân cách hàng nghìn
      // Ví dụ: "1.000" -> 1000, nhưng "1.5" -> 1.5
      if (afterDot.length === 3 && dotIndex > 0) {
        // Kiểm tra xem trước dấu . có ít hơn 4 chữ số không
        const beforeDot = strValue.substring(0, dotIndex);
        if (beforeDot.length <= 3) {
          // Có thể là số thập phân hoặc số nguyên
          // Để an toàn, giữ nguyên (1.000 = 1.000)
          return parseFloat(strValue);
        }
        // Nếu trước dấu . có hơn 3 chữ số -> chắc chắn là phân cách (1234.567 -> có dấu . không đúng vị trí)
        return parseFloat(strValue.replace(/\./g, ''));
      }
      
      // Trường hợp khác: giữ nguyên như số thập phân
      return parseFloat(strValue);
    }

    // Case 5: Chỉ có 1 dấu , và không có dấu .
    if (commaCount === 1 && dotCount === 0) {
      // Tương tự logic với dấu .
      const commaIndex = strValue.indexOf(',');
      const afterComma = strValue.substring(commaIndex + 1);
      
      if (afterComma.length === 3 && commaIndex > 0) {
        const beforeComma = strValue.substring(0, commaIndex);
        if (beforeComma.length <= 3) {
          // Giữ nguyên, chuyển , thành .
          return parseFloat(strValue.replace(',', '.'));
        }
        return parseFloat(strValue.replace(/,/g, ''));
      }
      
      // Trường hợp khác: chuyển , thành .
      return parseFloat(strValue.replace(',', '.'));
    }

    // Case 6: Không có dấu gì -> parse bình thường
    return parseFloat(strValue);
  });
}
