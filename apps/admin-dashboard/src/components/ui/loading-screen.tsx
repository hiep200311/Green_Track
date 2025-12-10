import React from 'react';
import { Leaf } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-green-50 rounded-full blur-[120px] opacity-60 animate-pulse-slow"></div>
        <div className="absolute top-[40%] right-[0%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-[100px] opacity-40 animate-pulse-slower"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Logo Container with Ripple Effect */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-green-500 rounded-full blur-xl opacity-20 animate-ping-slow"></div>
          <div className="relative bg-white p-6 rounded-full shadow-2xl shadow-green-100 border border-slate-50 flex items-center justify-center">
            <Leaf className="w-12 h-12 text-green-600 fill-green-600 animate-float" />
          </div>
          {/* Spinning ring around logo */}
          <div className="absolute top-0 left-0 -inset-1 rounded-full border border-green-100 border-t-green-500 animate-spin-slow"></div>
        </div>

        {/* Text and Loader */}
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            GreenTrack
            <span className="text-green-600">.</span>
          </h2>

          <div className="flex flex-col items-center gap-2">
            <div className="h-1 w-32 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-400 to-green-600 w-1/2 animate-slide-indeterminate rounded-full"></div>
            </div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest animate-pulse">
              Đang tải dữ liệu
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.05); }
        }
        @keyframes pulse-slower {
            0%, 100% { opacity: 0.4; transform: scale(1); }
            50% { opacity: 0.2; transform: scale(1.1); }
          }
        @keyframes slide-indeterminate {
            0% { transform: translateX(-100%); width: 20%; }
            50% { transform: translateX(50%); width: 50%; }
            100% { transform: translateX(200%); width: 20%; }
        }
        @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        @keyframes ping-slow {
            0% { transform: scale(0.8); opacity: 0.5; }
            100% { transform: scale(1.5); opacity: 0; }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-pulse-slow {
            animation: pulse-slow 4s ease-in-out infinite;
        }
        .animate-pulse-slower {
            animation: pulse-slower 6s ease-in-out infinite;
        }
        .animate-slide-indeterminate {
            animation: slide-indeterminate 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-spin-slow {
            animation: spin-slow 8s linear infinite;
        }
        .animate-ping-slow {
            animation: ping-slow 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;
