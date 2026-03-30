import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from "react";

interface AdminContextValue {
  isAdmin: boolean;
  isAdminLoading: boolean;
  adminLogin: (password: string) => boolean;
  adminLogout: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const ADMIN_PASSWORD = "786420";
const ADMIN_SESSION_KEY = "idz_admin_session";

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(true);

  useEffect(() => {
    try {
      const val = localStorage.getItem(ADMIN_SESSION_KEY);
      if (val === "active") setIsAdmin(true);
    } catch {}
    setIsAdminLoading(false);
  }, []);

  function adminLogin(password: string): boolean {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      localStorage.setItem(ADMIN_SESSION_KEY, "active");
      return true;
    }
    return false;
  }

  function adminLogout() {
    setIsAdmin(false);
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }

  const value = useMemo(
    () => ({ isAdmin, isAdminLoading, adminLogin, adminLogout }),
    [isAdmin, isAdminLoading],
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
