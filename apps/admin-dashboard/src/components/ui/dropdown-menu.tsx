import * as React from 'react';
import { useState, useRef, useEffect, createContext, useContext } from 'react';

interface DropdownContextType {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  triggerId: string;
  setTriggerId: React.Dispatch<React.SetStateAction<string>>;
}

const DropdownContext = createContext<DropdownContextType>({
  isOpen: false,
  setIsOpen: () => {},
  triggerId: '',
  setTriggerId: () => {},
});

const DropdownMenu = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [triggerId, setTriggerId] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <DropdownContext.Provider
      value={{ isOpen, setIsOpen, triggerId, setTriggerId }}
    >
      <div className="relative inline-block text-left" ref={menuRef}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
};

const DropdownMenuTrigger = ({
  children,
  asChild = false,
}: {
  children: React.ReactNode;
  asChild?: boolean;
}) => {
  const { isOpen, setIsOpen, setTriggerId } = useContext(DropdownContext);
  const triggerRef = useRef<HTMLButtonElement | null>(
    null,
  ) as React.MutableRefObject<HTMLButtonElement | null>;
  const id = React.useId();

  useEffect(() => {
    setTriggerId(id);
  }, [id, setTriggerId]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setIsOpen((prev) => !prev);
    }
  };

  const props: any = {
    ref: triggerRef,
    id: id,
    'aria-haspopup': 'menu',
    'aria-expanded': isOpen,
    onClick: () => setIsOpen((prev) => !prev),
    onKeyDown: handleKeyDown,
  };

  if (asChild && React.isValidElement(children)) {
    // We need to merge refs if the child already has one.
    const childProps = {
      ...props,
      ...children.props,
      ref: (node: HTMLButtonElement) => {
        triggerRef.current = node;
        const { ref } = children as any;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
    };
    return React.cloneElement(children, childProps);
  }
  return (
    <button type="button" {...props}>
      {children}
    </button>
  );
};

const DropdownMenuContent = ({
  children,
  align = 'start',
  sideOffset = 4,
  className,
}: {
  children: React.ReactNode;
  align?: 'start' | 'end';
  sideOffset?: number;
  className?: string;
}) => {
  const { isOpen, triggerId } = useContext(DropdownContext);
  if (!isOpen) return null;

  const positionClass = align === 'end' ? 'right-0' : 'left-0';

  return (
    <div
      className={`origin-top-right absolute ${positionClass} w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 ${
        className ?? ''
      }`}
      style={{ marginTop: `${sideOffset}px` }}
    >
      <div
        className="py-1"
        role="menu"
        aria-orientation="vertical"
        aria-labelledby={triggerId}
      >
        {children}
      </div>
    </div>
  );
};

const DropdownMenuItem = ({
  children,
  asChild = false,
  className,
  onClick,
}: {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
  onClick?: (e: any) => void;
}) => {
  const { setIsOpen } = useContext(DropdownContext);

  if (asChild && React.isValidElement(children)) {
    const child = children as any;
    const childProps = {
      onClick: (e: any) => {
        if (child.props.onClick) child.props.onClick(e);
        if (onClick) onClick(e);
        setIsOpen(false);
      },
      onKeyDown: (e: any) => {
        if (child.props.onKeyDown) child.props.onKeyDown(e);
        if (e.key === 'Enter' || e.key === ' ') setIsOpen(false);
      },
      className: `${className ?? ''} ${child.props.className ?? ''}`,
    };
    return React.cloneElement(child, childProps);
  }

  return (
    <a
      href="#"
      className={`block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 ${
        className ?? ''
      }`}
      role="menuitem"
      onClick={(e) => {
        e.preventDefault();
        if (onClick) onClick(e);
        setIsOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') setIsOpen(false);
      }}
    >
      {children}
    </a>
  );
};

const DropdownMenuLabel = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={`px-4 py-2 text-sm font-semibold text-gray-900 ${
        className ?? ''
      }`}
    >
      {children}
    </div>
  );
};

const DropdownMenuSeparator = ({ className }: { className?: string }) => {
  return <div className={`my-1 h-px bg-gray-200 ${className ?? ''}`} />;
};

const DropdownMenuGroup = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return <div className={className}>{children}</div>;
};

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
};
