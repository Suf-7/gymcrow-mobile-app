import { useQueryClient } from '@tanstack/react-query';
import { addNetworkStateListener } from 'expo-network';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { setBackgroundSend } from '@/src/features/check-in/backgroundSend';
import { saveScan, sendScans, waitingScans, type ScanOutcome } from '@/src/features/check-in/scanQueue';

const RETRY_MS = 30_000;

type CheckInValue = {
  /** Scans saved on this phone that the gym has not received yet. */
  waiting: number;
  /** Why an earlier offline scan was refused, until it is dismissed. */
  refusal: string | null;
  dismissRefusal: () => void;
  checkIn: (code: string) => Promise<ScanOutcome>;
};

const CheckInContext = createContext<CheckInValue | null>(null);

export function CheckInProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const memberId = profile?.id ?? null;
  const [waiting, setWaiting] = useState(0);
  const [refusal, setRefusal] = useState<string | null>(null);

  const send = useCallback(async () => {
    if (!memberId) return new Map<string, ScanOutcome>();
    const outcomes = await sendScans(memberId);
    const left = (await waitingScans(memberId)).length;
    setWaiting(left);
    await setBackgroundSend(left > 0);
    if (outcomes.size) queryClient.invalidateQueries({ queryKey: ['attendance'] });
    return outcomes;
  }, [memberId, queryClient]);

  const sendEarlier = useCallback(async () => {
    for (const outcome of (await send()).values()) {
      if (outcome.state === 'refused') setRefusal(outcome.message);
    }
  }, [send]);

  // On opening, on returning to the app, and as soon as the phone is back online.
  useEffect(() => {
    const run = () => {
      sendEarlier().catch(() => undefined);
    };
    run();
    const network = addNetworkStateListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) run();
    });
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });
    return () => {
      network.remove();
      app.remove();
    };
  }, [sendEarlier]);

  // Wi-Fi without internet never reports a change, so keep trying while scans wait.
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => sendEarlier().catch(() => undefined), RETRY_MS);
    return () => clearInterval(timer);
  }, [sendEarlier, waiting]);

  const checkIn = useCallback(
    async (code: string): Promise<ScanOutcome> => {
      if (!memberId) return { state: 'refused', message: 'Sign in to check in.' };
      const scan = await saveScan(memberId, code);
      const outcomes = await send();
      return outcomes.get(scan.id) ?? { state: 'waiting' };
    },
    [memberId, send],
  );

  const value = useMemo(
    () => ({ waiting, refusal, dismissRefusal: () => setRefusal(null), checkIn }),
    [checkIn, refusal, waiting],
  );
  return <CheckInContext.Provider value={value}>{children}</CheckInContext.Provider>;
}

export function useCheckIn() {
  const value = useContext(CheckInContext);
  if (!value) throw new Error('useCheckIn must be used within CheckInProvider');
  return value;
}
