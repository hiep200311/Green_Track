import AppRoutes from "./routes";
import { CompanyProvider } from "@/contexts/CompanyContext";

function App() {
  return (
    <CompanyProvider>
      <div className="App">
        <AppRoutes />
      </div>
    </CompanyProvider>
  );
}

export default App;
