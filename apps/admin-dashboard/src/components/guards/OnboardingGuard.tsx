import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface OnboardingStatus {
  hasCompanyInfo: boolean;
  hasFacility: boolean;
  isComplete: boolean;
  companyId?: string;
  companyName?: string;
}

interface OnboardingGuardProps {
  children: React.ReactNode;
}

const OnboardingGuard: React.FC<OnboardingGuardProps> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<OnboardingStatus | null>(null);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      // MOCK MODE BYPASS
      const token = localStorage.getItem('accessToken');
      if (token === 'mock-token') {
        setStatus({
          hasCompanyInfo: true,
          hasFacility: true,
          isComplete: true,
          companyId: '1',
          companyName: 'Mock Company',
        });
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me/onboarding-status');
        setStatus(response.data);
      } catch (error) {
        console.error('Error checking onboarding status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkOnboardingStatus();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Đang kiểm tra...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If onboarding is not complete, redirect to appropriate step
  if (status && !status.isComplete) {
    // Allow access to onboarding pages and /facilities/new
    if (
      location.pathname.startsWith('/onboarding') ||
      location.pathname === '/facilities/new'
    ) {
      // If on company page but company is already complete, redirect to add facility
      if (
        location.pathname === '/onboarding/company' &&
        status.hasCompanyInfo &&
        !status.hasFacility
      ) {
        return <Navigate to="/facilities/new" replace />;
      }
      return <>{children}</>;
    }

    // Redirect to appropriate onboarding step
    if (!status.hasCompanyInfo) {
      return <Navigate to="/onboarding/company" replace />;
    }
    if (!status.hasFacility) {
      return <Navigate to="/facilities/new" replace />;
    }
  }

  // Onboarding complete, allow access
  return <>{children}</>;
};

export default OnboardingGuard;
