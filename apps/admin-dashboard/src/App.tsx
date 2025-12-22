import { AuthProvider } from './contexts/AuthContext';
import AppRoutes from './routes';
import { Toaster } from 'sonner';

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppRoutes />
        <Toaster
          position="bottom-right"
          expand={true}
          duration={3000}
          visibleToasts={5}
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                'group flex items-start gap-4 w-full p-5 bg-white/90 backdrop-blur-2xl border border-white/50 rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.12)] font-sans pointer-events-auto',
              content: 'flex-1 flex flex-col gap-1 min-w-0 pt-0.5',
              title:
                'text-[13px] font-black text-slate-900 uppercase tracking-tight leading-none',
              description:
                'text-[11px] font-medium text-slate-500 leading-relaxed',
              icon: 'flex-shrink-0 mt-0.5 relative z-10',
            },
          }}
        />
      </div>
    </AuthProvider>
  );
}

export default App;
