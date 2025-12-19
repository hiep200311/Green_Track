import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { api } from '@/services/api';

const AuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    const refreshToken = searchParams.get('refreshToken');

    if (token && refreshToken) {
      // Store tokens in localStorage (đúng key)
      localStorage.setItem('accessToken', token);
      localStorage.setItem('refreshToken', refreshToken);

      // Debugging: log tokens and try direct API calls to verify Authorization header
      console.log('[auth-callback] token present? ', !!token, ' refresh present? ', !!refreshToken);
      console.log('[auth-callback] storing tokens to localStorage');

      const checkOnboarding = async () => {
        try {
          // Quick sanity check: call /auth/me to ensure token is accepted
          try {
            const me = await api.get('/auth/me');
            console.log('[auth-callback] /auth/me success', me.status, me.data);
            // store updated user
            localStorage.setItem('user', JSON.stringify(me.data));
          } catch (meErr: any) {
            console.error('[auth-callback] /auth/me failed', meErr?.response?.status, meErr?.response?.data || meErr.message);
            throw meErr;
          }

          // Then fetch onboarding status
          const status = await authService.getOnboardingStatus();
          console.log('[auth-callback] onboarding status', status);

          if (status.isComplete) {
            window.location.href = '/dashboard';
          } else if (status.hasCompanyInfo) {
            window.location.href = '/onboarding/facility';
          } else {
            window.location.href = '/onboarding/company';
          }
        } catch (error: any) {
          console.error('[auth-callback] checkOnboarding error', error?.response?.status, error?.response?.data || error.message);
          // Nếu lỗi xác thực, quay về login with message
          navigate('/login', { 
            replace: true,
            state: { error: 'Lỗi xác thực. Vui lòng thử lại.' }
          });
        }
      };

      checkOnboarding();
    } else {
      // Nếu không có token, quay về login
      navigate('/login', { 
        replace: true,
        state: { error: 'Đăng nhập thất bại. Vui lòng thử lại.' }
      });
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-slate-50">
      <div className="text-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto" />
        <h2 className="text-xl font-semibold text-slate-900">
          Đang xác thực...
        </h2>
        <p className="text-slate-500">
          Vui lòng đợi trong giây lát
        </p>
      </div>
    </div>
  );
};

export default AuthCallbackPage;