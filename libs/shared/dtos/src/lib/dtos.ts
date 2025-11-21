// ==========================================
// USER DTOs
// ==========================================

export interface CreateUserDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: 'ADMIN' | 'MANAGER' | 'USER';
}

export interface UpdateUserDto {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: 'ADMIN' | 'MANAGER' | 'USER';
  isActive?: boolean;
}

export interface UserResponseDto {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  isActive: boolean;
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
  firstName?: string;
  lastName?: string;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserResponseDto;
}

export interface JwtPayloadDto {
  sub: string;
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
  description?: string;
  address?: string;
}

export interface UpdateCompanyDto {
  name?: string;
  description?: string;
  address?: string;
  isActive?: boolean;
}

export interface CompanyResponseDto {
  id: string;
  name: string;
  description?: string;
  address?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// FACILITY DTOs
// ==========================================

export interface CreateFacilityDto {
  name: string;
  companyId: string;
  address?: string;
  type?: string;
  capacity?: number;
  description?: string;
}

export interface UpdateFacilityDto {
  name?: string;
  address?: string;
  type?: string;
  capacity?: number;
  description?: string;
  isActive?: boolean;
}

export interface FacilityResponseDto {
  id: string;
  name: string;
  companyId: string;
  address?: string;
  type?: string;
  capacity?: number;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// EMISSION DTOs
// ==========================================

export interface CreateEmissionRecordDto {
  facilityId: string;
  date: Date;
  scope: number;
  category: string;
  amount: number;
  unit: string;
  description?: string;
}

export interface UpdateEmissionRecordDto {
  date?: Date;
  scope?: number;
  category?: string;
  amount?: number;
  unit?: string;
  description?: string;
}

export interface EmissionRecordResponseDto {
  id: string;
  facilityId: string;
  userId: string;
  date: Date;
  scope: number;
  category: string;
  amount: number;
  unit: string;
  description?: string;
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
