import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { authService, User } from '../services/auth.service';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    fullName?: string;
    phone?: string;
    companyId?: string;
    companyName?: string;
  }) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  isSystemAdmin: boolean;
  isCompanyAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = async () => {
      const storedUser = authService.getStoredUser();

      if (storedUser && authService.isAuthenticated()) {
        try {
          // Verify token is still valid by fetching profile
          const currentUser = await authService.getProfile();
          setUser(currentUser);
        } catch (error) {
          // Token invalid, clear auth data
          authService.logout();
          setUser(null);
        }
      }

      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Mock login for frontend development
      console.log('Mock login active');
      await new Promise((resolve) => setTimeout(resolve, 800));
      setUser({
        id: '1',
        email,
        fullName: 'Demo User',
        role: 'COMPANY_ADMIN',
        companyId: '1',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      // Store dummy token
      localStorage.setItem('accessToken', 'mock-token');
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: '1',
          email,
          fullName: 'Demo User',
          role: 'COMPANY_ADMIN',
        }),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    fullName?: string;
    phone?: string;
    companyId?: string;
    companyName?: string;
  }) => {
    setIsLoading(true);
    try {
      const response = await authService.register(data);
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const refreshProfile = async () => {
    if (!authService.isAuthenticated()) return;

    try {
      const currentUser = await authService.getProfile();
      setUser(currentUser);
    } catch (error) {
      // If refresh fails, logout
      logout();
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    setIsLoading(true);
    try {
      // Simulate update
      setUser((prev) => {
        if (!prev) return null;
        const updated = {
          ...prev,
          ...data,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem('user', JSON.stringify(updated));
        return updated;
      });
      await new Promise((resolve) => setTimeout(resolve, 500));
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshProfile,
    updateProfile,
    isSystemAdmin: user?.role === 'SYSTEM_ADMIN',
    isCompanyAdmin: user?.role === 'COMPANY_ADMIN',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
