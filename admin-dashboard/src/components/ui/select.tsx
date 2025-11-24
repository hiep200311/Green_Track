import * as React from "react";
import { useState, useRef, useEffect, createContext, useContext } from "react";
import { ChevronDown } from "lucide-react";

interface SelectContextType {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  value: string;
  setValue: (value: string) => void;
  triggerId: string;
}

const SelectContext = createContext<SelectContextType | undefined>(undefined);

const useSelectContext = () => {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error("useSelectContext must be used within Select");
  }
  return context;
};

interface SelectProps {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
  defaultValue?: string;
}

const Select = ({
  children,
  value: controlledValue,
  onValueChange,
  defaultValue = "",
}: SelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState(controlledValue ?? defaultValue);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerId = React.useId();

  // Controlled value prop takes precedence
  React.useEffect(() => {
    if (controlledValue !== undefined) {
      setValue(controlledValue);
    }
  }, [controlledValue]);

  const handleValueChange = (newValue: string) => {
    setValue(newValue);
    onValueChange?.(newValue);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <SelectContext.Provider
      value={{
        isOpen,
        setIsOpen,
        value,
        setValue: handleValueChange,
        triggerId,
      }}
    >
      <div className="relative inline-block w-full text-left" ref={menuRef}>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

interface SelectTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
}

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className = "", children, ...props }, ref) => {
    const { isOpen, setIsOpen, triggerId } = useSelectContext();

    return (
      <button
        ref={ref}
        type="button"
        id={triggerId}
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`flex items-center justify-between px-3 py-2 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 w-full ${className}`}
        {...props}
      >
        <span className="flex items-center flex-1">{children}</span>
        <ChevronDown className="h-4 w-4 text-gray-400 ml-2 flex-shrink-0" />
      </button>
    );
  }
);
SelectTrigger.displayName = "SelectTrigger";

const SelectValue = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement> & { placeholder?: string }
>(({ placeholder = "Select an option", className = "", ...props }, ref) => {
  const { value } = useSelectContext();

  return (
    <span
      ref={ref}
      className={`text-sm ${
        !value ? "text-gray-400" : "text-gray-900"
      } ${className}`}
      {...props}
    >
      {value || placeholder}
    </span>
  );
});
SelectValue.displayName = "SelectValue";

const SelectContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { align?: "start" | "end" }
>(({ className = "", align = "start", ...props }, ref) => {
  const { isOpen, triggerId } = useSelectContext();

  if (!isOpen) return null;

  const positionClass = align === "end" ? "right-0" : "left-0";

  return (
    <div
      ref={ref}
      role="listbox"
      aria-labelledby={triggerId}
      className={`absolute ${positionClass} top-full mt-1 w-full rounded-md border border-gray-300 bg-white shadow-lg z-50 ${className}`}
      {...props}
    />
  );
});
SelectContent.displayName = "SelectContent";

const SelectItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { value: string }
>(({ value, children, className = "", ...props }, ref) => {
  const { value: selectedValue, setValue } = useSelectContext();
  const isSelected = selectedValue === value;

  return (
    <div
      ref={ref}
      role="option"
      aria-selected={isSelected}
      onClick={() => setValue(value)}
      className={`px-3 py-2 text-sm cursor-pointer ${
        isSelected
          ? "bg-blue-50 text-blue-900 font-medium"
          : "text-gray-900 hover:bg-gray-100"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});
SelectItem.displayName = "SelectItem";

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };
