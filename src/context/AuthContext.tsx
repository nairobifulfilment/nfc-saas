import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface SessionUser {
  id: number;
  email: string;
  full_name: string;
  role: string;
  merchant_id: number | null;
  is_active: number;
  mfa_enabled: number;
}

export interface MerchantProfile {
  id: number;
  merchant_code: string;
  business_name: string;
  trading_name: string;
  country: string;
  kyc_status: string;
  status: string;
  fulfilment_fee_kes: number;
  delivery_base_fee_kes: number;
  cod_fee_pct: number;
}

interface AuthContextValue {
  token: string | null;
  user: SessionUser | null;
  merchant: MerchantProfile | null;
  hasAdmin: boolean | null;
  envPasscodeConfigured: boolean;
  setSession: (token: string, user: SessionUser, merchant?: MerchantProfile | null) => void;
  clearSession: () => void;
  refreshAuthStatus: () => Promise<void>;
  apiFetch: <T = any>(url: string, options?: RequestInit) => Promise<T>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Hold Bearer token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [merchant, setMerchant] = useState<MerchantProfile | null>(null);
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) {
        const data = await res.json();
        setHasAdmin(Boolean(data.hasAdmin));
        setEnvPasscodeConfigured(Boolean(data.envPasscodeConfigured));
      }
    } catch {
      // ignore network error on initial check
    }
  }, []);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  const setSession = useCallback((newToken: string, newUser: SessionUser, newMerchant: MerchantProfile | null = null) => {
    setToken(newToken);
    setUser(newUser);
    setMerchant(newMerchant);
    setHasAdmin(true);
  }, []);

  const clearSession = useCallback(() => {
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken(null);
    setUser(null);
    setMerchant(null);
  }, [token]);

  const apiFetch = useCallback(
    async <T = any>(url: string, options: RequestInit = {}): Promise<T> => {
      const headers = new Headers(options.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      const res = await fetch(url, { ...options, headers });
      const text = await res.text();
      let json: any = {};
      try {
        json = text ? JSON.parse(text) : {};
      } catch {
        json = { error: text || 'Invalid server response' };
      }

      if (!res.ok) {
        if (res.status === 401 && token) {
          setToken(null);
          setUser(null);
          setMerchant(null);
        }
        throw new Error(json.error || `Request failed with status ${res.status}`);
      }
      return json as T;
    },
    [token]
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        merchant,
        hasAdmin,
        envPasscodeConfigured,
        setSession,
        clearSession,
        refreshAuthStatus,
        apiFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
