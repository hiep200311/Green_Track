import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import AppRoutes from './routes';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <div className="App">
          <AppRoutes />
        </div>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
