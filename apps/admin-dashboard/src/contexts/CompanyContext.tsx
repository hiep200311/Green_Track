import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CompanyContextType {
  companyName: string;
  setCompanyName: (name: string) => void;
  logo: string | null;
  setLogo: (logo: string | null) => void;
  // User info (managed largely by AuthContext now, but keeping for legacy refs or specific UI)
  userName: string;
  setUserName: (name: string) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  userAvatar: string | null;
  setUserAvatar: (avatar: string | null) => void;
  userRole: string;

  // Extended Company Info
  industry: string;
  setIndustry: (val: string) => void;
  contactEmail: string;
  setContactEmail: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  address: string;
  setAddress: (val: string) => void;
  employees: string;
  setEmployees: (val: string) => void;
  website: string;
  setWebsite: (val: string) => void;
  taxId: string;
  setTaxId: (val: string) => void;
  unitSystem: string;
  setUnitSystem: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const CompanyProvider = ({ children }: { children: ReactNode }) => {
  // Initialize with some "real-looking" data as if created during onboarding
  const [companyName, setCompanyName] = useState('GreenTrack Vietnam');
  const [logo, setLogo] = useState<string | null>(null);

  const [industry, setIndustry] = useState('Công nghệ phần mềm');
  const [contactEmail, setContactEmail] = useState('contact@greentrack.vn');
  const [phone, setPhone] = useState('0912345678');
  const [address, setAddress] = useState('Toà nhà Tech, Quận 1, TP.HCM');
  const [employees, setEmployees] = useState('50');
  const [website, setWebsite] = useState('https://greentrack.vn');
  const [taxId, setTaxId] = useState('0123456789');
  const [unitSystem, setUnitSystem] = useState('si'); // International System
  const [description, setDescription] = useState(
    'Giải pháp quản lý khí thải toàn diện.',
  );

  // Legacy user state (sync with AuthContext if needed later)
  const [userName, setUserName] = useState('Test User');
  const [userEmail, setUserEmail] = useState('admin@greentrack.vn');
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [userRole] = useState('Admin');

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

        industry,
        setIndustry,
        contactEmail,
        setContactEmail,
        phone,
        setPhone,
        address,
        setAddress,
        employees,
        setEmployees,
        website,
        setWebsite,
        taxId,
        setTaxId,
        unitSystem,
        setUnitSystem,
        description,
        setDescription,
      }}
    >
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};
