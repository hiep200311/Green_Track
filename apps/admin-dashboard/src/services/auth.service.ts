import { api } from './api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
  companyId?: string; // Optional: for adding users to existing company
  companyName?: string; // Optional: will auto-create company
}

export interface User {
  id: string;
  companyId?: string;
  googleEmail: string;
  fullName?: string;
  phone?: string;
  role: 'COMPANY_ADMIN' | 'SYSTEM_ADMIN';
  isActive: boolean;
  lastLogin?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface UpdateProfileRequest {
  fullName?: string;
  phone?: string;
  avatar?: string;
}

export const authService = {
  /**
   * Login user
   */
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);

    // Store tokens in localStorage
    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(response.data.user));

    return response.data;
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<User> => {
    const response = await api.patch<User>('/auth/me', data);
    const updatedUser = response.data;

    // Merge new data with existing user data in localStorage to preserve other fields
    const storedUser = authService.getStoredUser();
    if (storedUser) {
      localStorage.setItem(
        'user',
        JSON.stringify({ ...storedUser, ...updatedUser }),
      );
    } else {
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }

    return updatedUser;
  },

  changePassword: async (data: any): Promise<void> => {
    await api.post('/auth/change-password', data);
  },

  /**
   * Upload avatar image
   */
  uploadAvatar: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/upload/process-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.url;
  },

  /**
   * Register new user
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);

    // Store tokens in localStorage
    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(response.data.user));

    return response.data;
  },

  /**
   * Get current user profile
   */
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me');

    // Update user in localStorage
    localStorage.setItem('user', JSON.stringify(response.data));

    return response.data;
  },

  /**
   * Get onboarding status for current user
   */
  getOnboardingStatus: async (): Promise<{
    hasCompanyInfo: boolean;
    hasFacility: boolean;
    isComplete: boolean;
    companyId?: string;
    companyName?: string;
  }> => {
    const response = await api.get('/auth/me/onboarding-status');
    return response.data;
  },

  /**
   * Logout user
   */
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  /**
   * Get stored user from localStorage
   */
  getStoredUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;

    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('accessToken');
  },

  /**
   * Check if user has specific role
   */
  hasRole: (role: 'COMPANY_ADMIN' | 'SYSTEM_ADMIN'): boolean => {
    const user = authService.getStoredUser();
    return user?.role === role;
  },

  /**
   * Check if user is system admin
   */
  isSystemAdmin: (): boolean => {
    return authService.hasRole('SYSTEM_ADMIN');
  },

  /**
   * Check if user is company admin
   */
  isCompanyAdmin: (): boolean => {
    return authService.hasRole('COMPANY_ADMIN');
  },
};
