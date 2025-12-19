import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Package2, ArrowRight } from 'lucide-react';

// Local Button component to support specific variants used in this header
const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'outline' | 'ghost' | 'link' | 'white';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary: 'bg-green-600 text-white hover:bg-green-700 shadow-sm',
    outline:
      'border border-slate-200 bg-white hover:bg-slate-50 text-slate-900',
    ghost: 'hover:bg-slate-100 text-slate-700',
    link: 'text-green-600 underline-offset-4 hover:underline',
    white: 'bg-white text-green-700 hover:bg-slate-100 shadow-sm',
  };

  const sizes = {
    sm: 'h-9 px-3 text-xs',
    md: 'h-10 px-4 py-2 text-sm',
    lg: 'h-12 px-8 text-base',
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const HeaderGuest: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
            <Package2 className="h-5 w-5" />
          </div>
          GreenTrack
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-green-600 transition-colors">
            Giải pháp
          </Link>
          <Link
            to="/features"
            className="hover:text-green-600 transition-colors"
          >
            Tính năng
          </Link>
          <Link to="#" className="hover:text-green-600 transition-colors">
            Bảng giá
          </Link>
          <Link to="/about" className="hover:text-green-600 transition-colors">
            Về chúng tôi
          </Link>
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/login"
          >
            <Button variant="primary" size="sm" className="gap-2">
              Đăng nhập bằng tài khoản google<ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          {/* <Link to="/register">
            <Button variant="primary" size="sm" className="gap-2">
              Đăng ký ngay <ArrowRight className="h-4 w-4" />
            </Button>
          </Link> */}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <Menu className="h-6 w-6 text-slate-700" />
        </button>
      </div>

      {/* Mobile Menu Content */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-6 space-y-4">
          <Link to="/" className="block text-sm font-medium text-slate-700">
            Giải pháp
          </Link>
          <Link
            to="/features"
            className="block text-sm font-medium text-slate-700"
          >
            Tính năng
          </Link>
          <Link to="#" className="block text-sm font-medium text-slate-700">
            Bảng giá
          </Link>
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
            <Link to="/login">
              <Button variant="outline" className="w-full justify-center">
                Đăng nhập
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" className="w-full justify-center">
                Đăng ký ngay
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default HeaderGuest;
