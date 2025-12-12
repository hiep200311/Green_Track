/**
 * Number formatting utilities for Vietnamese locale
 * Handles conversion between display format (1.027.800) and raw number (1027800)
 */

/**
 * Format number theo định dạng Việt Nam với dấu . làm phân cách hàng nghìn
 * @param value - Số cần format
 * @param decimals - Số chữ số thập phân (mặc định: 0)
 * @returns String đã format hoặc empty string nếu invalid
 * 
 * @example
 * formatNumberVN(1027800) => "1.027.800"
 * formatNumberVN(1027800.5, 2) => "1.027.800,50"
 */
export function formatNumberVN(value: number | string | null | undefined, decimals: number = 0): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  const num = typeof value === 'string' ? parseNumberVN(value) : value;
  
  if (isNaN(num)) {
    return '';
  }

  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

/**
 * Parse số từ string format Việt Nam sang number
 * Hỗ trợ nhiều định dạng:
 * - "1.027.800" (VN format) => 1027800
 * - "1,027,800" (US format) => 1027800
 * - "1.027.800,50" (VN với thập phân) => 1027800.5
 * - "1027800" (raw number) => 1027800
 * 
 * @param value - String cần parse
 * @returns Number đã parse hoặc NaN nếu invalid
 */
export function parseNumberVN(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === '') {
    return NaN;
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
    
    // Nếu sau dấu . có đúng 3 chữ số -> có thể là phân cách hàng nghìn
    // Ví dụ: "1.000" -> 1000, nhưng "1.5" -> 1.5
    if (afterDot.length === 3 && dotIndex > 0) {
      const beforeDot = strValue.substring(0, dotIndex);
      // Nếu trước dấu . có > 3 chữ số -> chắc chắn là lỗi format
      if (beforeDot.length > 3) {
        // Có thể là 1234.567 (số thập phân) hoặc 1.234.567 (thiếu dấu ở giữa)
        // Parse bình thường, nếu lỗi thì return NaN
        return parseFloat(strValue.replace(/\./g, ''));
      }
      // Nếu <= 3 chữ số -> không chắc chắn, giả định là phân cách
      // "999.000" -> 999000
      return parseFloat(strValue.replace(/\./g, ''));
    }
    
    // Trường hợp khác: giữ nguyên như số thập phân
    return parseFloat(strValue);
  }

  // Case 5: Chỉ có 1 dấu , và không có dấu .
  if (commaCount === 1 && dotCount === 0) {
    const commaIndex = strValue.indexOf(',');
    const afterComma = strValue.substring(commaIndex + 1);
    
    // Logic tương tự như case 4
    if (afterComma.length === 3 && commaIndex > 0) {
      const beforeComma = strValue.substring(0, commaIndex);
      if (beforeComma.length > 3) {
        return parseFloat(strValue.replace(/,/g, ''));
      }
      return parseFloat(strValue.replace(/,/g, ''));
    }
    
    // Trường hợp khác: chuyển , thành .
    return parseFloat(strValue.replace(',', '.'));
  }

  // Case 6: Không có dấu gì -> parse bình thường
  return parseFloat(strValue);
}

/**
 * Hook để xử lý input number với format VN
 * Returns [displayValue, setRawValue, rawValue]
 * 
 * @example
 * const [displayValue, setRawValue, rawValue] = useNumberInput('');
 * 
 * <input 
 *   value={displayValue}
 *   onChange={(e) => setRawValue(e.target.value)}
 * />
 * 
 * // User nhập "1.027.800"
 * // displayValue = "1.027.800"
 * // rawValue = 1027800 (gửi lên API)
 */
export function useNumberInput(initialValue: number | string = '') {
  const [rawValue, setRawValueState] = React.useState<number>(() => {
    if (typeof initialValue === 'number') return initialValue;
    return parseNumberVN(initialValue);
  });

  const displayValue = React.useMemo(() => {
    if (isNaN(rawValue)) return '';
    return formatNumberVN(rawValue);
  }, [rawValue]);

  const setRawValue = React.useCallback((value: string | number) => {
    if (typeof value === 'number') {
      setRawValueState(value);
    } else {
      const parsed = parseNumberVN(value);
      setRawValueState(parsed);
    }
  }, []);

  return [displayValue, setRawValue, rawValue] as const;
}

// React import (conditional)
import * as React from 'react';
