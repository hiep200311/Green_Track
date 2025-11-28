import React, { createContext, useContext, useState, ReactNode } from "react";

interface CompanyContextType {
  companyName: string;
  setCompanyName: (name: string) => void;
  logo: string | null;
  setLogo: (logo: string | null) => void;
  userName: string;
  setUserName: (name: string) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  userAvatar: string | null;
  setUserAvatar: (avatar: string | null) => void;
  userRole: string;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const CompanyProvider = ({ children }: { children: ReactNode }) => {
  const [companyName, setCompanyName] = useState("Green Track");
  const [logo, setLogo] = useState<string | null>(null);
  const [userName, setUserName] = useState("Test User");
  const [userEmail, setUserEmail] = useState("admin@greentrack.vn");
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [userRole] = useState("Admin"); // Role is typically read-only for the user

  return (
    <CompanyContext.Provider
      value={{
        companyName,
        setCompanyName,
        logo,
        setLogo,
        userName,
        setUserName,
        userEmail,
        setUserEmail,
        userAvatar,
        setUserAvatar,
        userRole,
      }}
    >
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error("useCompany must be used within a CompanyProvider");
  }
  return context;
};
