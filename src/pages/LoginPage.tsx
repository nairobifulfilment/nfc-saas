import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { hasAdmin, envPasscodeConfigured, setSession, user, refreshAuthStatus } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  useEffect(() => {
    if (user) {
      if (user.role === 'DRIVER') navigate('/driver', { replace: true });
      else if (user.merchant_id) navigate('/merchant', { replace: true });
      else navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/bootstrap-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          full_name: fullName,
          password,
          admin_passcode: adminPasscode || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Initialization failed');
      setSession(json.token, json.user, null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Sign in failed');

      let merchant = null;
      if (json.user?.merchant_id) {
        const meRes = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${json.token}` },
        });
        if (meRes.ok) {
          const meJson = await meRes.json();
          merchant = meJson.merchant || null;
        }
      }
      setSession(json.token, json.user, merchant);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F5F5F5] flex items-center justify-center px-4 py-16">
      <SeoHead routeKey="login" />
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-lg p-8 space-y-6">
        <div className="space-y-2">
          <BrandLogo className="h-10 w-auto" />
          <h1 className="font-display font-bold text-2xl text-[#101010] pt-2">
            {hasAdmin === false ? 'Initialize Super Administrator' : 'NFC Operations & Merchant Portal'}
          </h1>
          <p className="text-sm text-neutral-600">
            {hasAdmin === false
              ? 'First-run platform setup: register the primary Super Administrator credentials to unlock the NFC Enterprise Operations Platform.'
              : 'Sign in with your NFC staff, driver, or international merchant credentials.'}
          </p>
        </div>

        {error && <div className="p-3 text-sm text-[#C9232C] bg-red-50 border border-red-200 rounded-md">{error}</div>}

        {hasAdmin === false ? (
          <form onSubmit={handleBootstrap} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Administrator Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Operations Director"
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Administrator Email *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nfc.co.ke"
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Password (min 8 characters) *</label>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            {envPasscodeConfigured && (
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Server Bootstrap Passcode *</label>
                <input
                  required
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] transition-colors inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              {submitting ? 'Initializing...' : 'Claim Super Administrator Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {submitting ? 'Signing In...' : 'Sign In to Workspace'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
