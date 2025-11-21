import * as React from "react";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: React.ReactNode;
}

export const Badge = ({ children, className = "", ...props }: BadgeProps) => {
  return (
    <span
      role="status"
      className={`inline-flex items-center justify-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
