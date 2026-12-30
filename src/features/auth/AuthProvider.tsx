import { useQueryClient } from '@tanstack/react-query';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, api, setAccessToken, setUnauthorizedHandler } from '@/src/services/api';
import { clearToken, readToken, saveToken } from '@/src/services/sessionStore';
import type { AuthResponse, MemberProfile, RegisterBody } from '@/src/types/api';

export type AuthStatus = 'loading' | 'signed_out' | 'member' | 'disabled' | 'error';

type AuthContextValue = {
  status: AuthStatus;
  profile: MemberProfile | null;
  error: unknown;
  signIn: (email: string, password: string, gymId?: string) => Promise<void>;
  register: (body: RegisterBody) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  retry: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);

  const applyProfile = useCallback((next: MemberProfile) => {
    setProfile(next);
    setError(null);
    setStatus(next.accountStatus === 'disabled' ? 'disabled' : 'member');
  }, []);

  // Cached bills, passes and health logs must not survive into the next account.
  const endSession = useCallback(async () => {
    setAccessToken(null);
    setProfile(null);
    setStatus('signed_out');
    queryClient.clear();
    await clearToken();
  }, [queryClient]);

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Local sign-out still proceeds when the network call fails.
    }
    await endSession();
  }, [endSession]);

  const deleteAccount = useCallback(
    async (password: string) => {
      await api.deleteMe(password);
      await endSession();
    },
    [endSession],
  );

  useEffect(() => {
    setUnauthorizedHandler(() => {
      endSession().catch(() => undefined);
    });
    return () => setUnauthorizedHandler(null);
  }, [endSession]);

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

  const startSession = useCallback(
    async (result: AuthResponse) => {
      queryClient.clear();
      await saveToken(result.token);
      setAccessToken(result.token);
      applyProfile(result.profile);
    },
    [applyProfile, queryClient],
  );
  const signIn = useCallback(
    async (email: string, password: string, gymId?: string) =>
      startSession(await api.login({ email, password, gymId })),
    [startSession],
  );
  const register = useCallback(
    async (body: RegisterBody) => startSession(await api.register(body)),
    [startSession],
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
      register,
      deleteAccount,
      signOut,
      refreshProfile,
      retry: () => setAttempt((current) => current + 1),
    }),
    [deleteAccount, error, profile, refreshProfile, register, signIn, signOut, status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
