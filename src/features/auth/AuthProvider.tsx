import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, api, setAccessToken, setUnauthorizedHandler } from '@/src/services/api';
import { clearToken, readToken, saveToken } from '@/src/services/sessionStore';
import type { MemberProfile } from '@/src/types/api';

export type AuthStatus = 'loading' | 'signed_out' | 'member' | 'disabled' | 'error';

type AuthContextValue = {
  status: AuthStatus;
  profile: MemberProfile | null;
  error: unknown;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  retry: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);

  const applyProfile = useCallback((next: MemberProfile) => {
    setProfile(next);
    setError(null);
    setStatus(next.accountStatus === 'disabled' ? 'disabled' : 'member');
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Local sign-out still proceeds when the network call fails.
    }
    await clearToken();
    setAccessToken(null);
    setProfile(null);
    setStatus('signed_out');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearToken().catch(() => undefined);
      setAccessToken(null);
      setProfile(null);
      setStatus('signed_out');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function restore() {
      setStatus('loading');
      const stored = await readToken();
      if (cancelled) return;
      if (!stored) {
        setAccessToken(null);
        setProfile(null);
        setStatus('signed_out');
        return;
      }
      setAccessToken(stored);
      try {
        const next = await api.me();
        if (!cancelled) applyProfile(next);
      } catch (restoreError) {
        if (cancelled) return;
        if (restoreError instanceof ApiError && restoreError.code === 'account_disabled') {
          setStatus('disabled');
          return;
        }
        if (restoreError instanceof ApiError && restoreError.status === 401) {
          await clearToken();
          setAccessToken(null);
          setStatus('signed_out');
          return;
        }
        setError(restoreError);
        setStatus('error');
      }
    }
    restore().catch((restoreError) => {
      if (!cancelled) {
        setError(restoreError);
        setStatus('error');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applyProfile, attempt]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const result = await api.login({ email, password });
      await saveToken(result.token);
      setAccessToken(result.token);
      applyProfile(result.profile);
    },
    [applyProfile],
  );

  const refreshProfile = useCallback(async () => {
    const next = await api.me();
    applyProfile(next);
  }, [applyProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      profile,
      error,
      signIn,
      signOut,
      refreshProfile,
      retry: () => setAttempt((current) => current + 1),
    }),
    [error, profile, refreshProfile, signIn, signOut, status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
