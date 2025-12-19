import React from 'react';
import { parseNumberVN, formatNumberVN } from '../../lib/number-utils';

interface NumberInputProps {
  value: number | string;
  onChange: (value: number) => void;
  placeholder?: string;
  className?: string;
  min?: number;
  max?: number;
  decimals?: number;
  id?: string;
  disabled?: boolean;
  allowNegative?: boolean;
}

/**
 * Input component hỗ trợ nhập số theo định dạng Việt Nam
 * Tự động format số với dấu . làm phân cách hàng nghìn
 *
 * @example
 * <NumberInput
 *   value={electricityAmount}
 *   onChange={(val) => setElectricityAmount(val)}
 *   placeholder="Nhập lượng điện"
 *   decimals={2}
 * />
 */
export const NumberInput: React.FC<NumberInputProps> = ({
  id,
  value,
  onChange,
  placeholder = '0',
  className = '',
  min,
  max,
  decimals = 0,
  disabled = false,
  allowNegative = false,
}) => {
  // State để lưu giá trị đang nhập (chưa format)
  const [inputValue, setInputValue] = React.useState<string>('');
  const [isFocused, setIsFocused] = React.useState(false);

  // Sync với prop value khi không focus
  React.useEffect(() => {
    if (!isFocused) {
      const numValue = typeof value === 'number' ? value : parseNumberVN(value);
      if (!isNaN(numValue) && numValue !== 0) {
        setInputValue(formatNumberVN(numValue, decimals));
      } else {
        setInputValue('');
      }
    }
  }, [value, isFocused, decimals]);

  const handleFocus = () => {
    setIsFocused(true);
    // Khi focus, hiển thị số raw (không format) để dễ chỉnh sửa
    const numValue = typeof value === 'number' ? value : parseNumberVN(value);
    if (!isNaN(numValue) && numValue !== 0) {
      setInputValue(String(numValue));
    } else {
      setInputValue('');
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Khi blur, parse và gọi onChange
    const parsed = parseNumberVN(inputValue);

    if (!isNaN(parsed)) {
      // Validate min/max
      let finalValue = parsed;
      if (min !== undefined && finalValue < min) finalValue = min;
      if (max !== undefined && finalValue > max) finalValue = max;
      if (!allowNegative && finalValue < 0) finalValue = 0;

      onChange(finalValue);

      // Format lại để hiển thị
      if (finalValue !== 0) {
        setInputValue(formatNumberVN(finalValue, decimals));
      } else {
        setInputValue('');
      }
    } else {
      // Nếu parse lỗi, reset về giá trị cũ
      const numValue = typeof value === 'number' ? value : parseNumberVN(value);
      if (!isNaN(numValue) && numValue !== 0) {
        setInputValue(formatNumberVN(numValue, decimals));
      } else {
        setInputValue('');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;

    // Cho phép nhập các ký tự: số, dấu . dấu , dấu - (nếu allowNegative)
    const allowedChars = allowNegative ? /^-?[\d.,]*$/ : /^[\d.,]*$/;

    if (allowedChars.test(newValue) || newValue === '') {
      setInputValue(newValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Cho phép: Backspace, Delete, Tab, Escape, Enter, Home, End, Arrow keys
    const allowedKeys = [
      'Backspace',
      'Delete',
      'Tab',
      'Escape',
      'Enter',
      'Home',
      'End',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
    ];

    if (allowedKeys.includes(e.key)) {
      return;
    }

    // Cho phép Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if (e.ctrlKey || e.metaKey) {
      return;
    }

    // Chỉ cho phép nhập số, dấu . dấu , và dấu -
    const isNumber = /^\d$/.test(e.key);
    const isDot = e.key === '.';
    const isComma = e.key === ',';
    const isMinus = e.key === '-' && allowNegative;

    if (!isNumber && !isDot && !isComma && !isMinus) {
      e.preventDefault();
    }
  };

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      value={inputValue}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      className={className}
      disabled={disabled}
    />
  );
};
