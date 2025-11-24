// ==========================================
// USER DTOs
// ==========================================

export interface CreateUserDto {
  companyId?: bigint;
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
  role?: 'COMPANY_ADMIN' | 'SYSTEM_ADMIN';
}

export interface UpdateUserDto {
  companyId?: bigint;
  email?: string;
  fullName?: string;
  phone?: string;
  role?: 'COMPANY_ADMIN' | 'SYSTEM_ADMIN';
  isActive?: boolean;
}

export interface UserResponseDto {
  id: bigint;
  companyId?: bigint | null;
  email: string;
  fullName?: string;
  phone?: string;
  role: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// AUTH DTOs
// ==========================================

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
  companyId?: bigint;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserResponseDto;
}

export interface JwtPayloadDto {
  sub: bigint;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

// ==========================================
// COMPANY DTOs
// ==========================================

export interface CreateCompanyDto {
  name: string;
  sector?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  postalCode?: string;
}

export interface UpdateCompanyDto {
  name?: string;
  sector?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  postalCode?: string;
}

export interface CompanyResponseDto {
  id: bigint;
  name: string;
  sector?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  postalCode?: string;
  createdAt: Date;
  updatedAt: Date;
}


// ==========================================
// COMMON DTOs
// ==========================================

export interface PaginationDto {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponseDto<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiErrorDto {
  statusCode: number;
  message: string | string[];
  error?: string;
  timestamp: string;
  path: string;
}
