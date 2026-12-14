import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchAdminMe, signOutStaff, type StaffUser } from './api';

interface AdminAuthContextValue {
  user: StaffUser | null;
  permissions: string[];
  loading: boolean;
  error: string | null;
  hasPermission: (perm: string) => boolean;
  refresh: () => Promise<StaffUser | null>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<StaffUser | null> => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminMe();
      setUser(data.user);
      setPermissions(data.permissions || []);
      return data.user;
    } catch (err) {
      setUser(null);
      setPermissions([]);
      setError(err instanceof Error ? err.message : 'Not authenticated');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await signOutStaff();
    } finally {
      setUser(null);
      setPermissions([]);
    }
  }, []);

  const hasPermission = useCallback(
    (perm: string) => permissions.includes(perm),
    [permissions]
  );

  return (
    <AdminAuthContext.Provider
      value={{ user, permissions, loading, error, hasPermission, refresh, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
