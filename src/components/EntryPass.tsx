import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AppText } from '@/src/components/ui/AppText';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { QRDisplay } from '@/src/components/ui/QRDisplay';
import { entryUnavailableMessage, isEntryCodeExpired, msUntilRefresh } from '@/src/lib/entry';
import { api } from '@/src/services/api';
import { colors } from '@/src/theme/tokens';

/** The member's own code, for reception to scan when the member cannot scan the poster. */
export function EntryPass() {
  const [now, setNow] = useState(() => Date.now());
  const entry = useQuery({ queryKey: ['entry-code'], queryFn: () => api.entryCode() });
  const pass = entry.data;
  const refetchEntry = entry.refetch;
  const expiresAt = pass?.available ? pass.expiresAt : null;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!expiresAt) return;
    const delay = msUntilRefresh(expiresAt, Date.now());
    if (delay === 0) {
      refetchEntry();
      return;
    }
    const timer = setTimeout(() => refetchEntry(), delay);
    return () => clearTimeout(timer);
  }, [expiresAt, refetchEntry]);

  if (entry.isError) {
    return <ErrorState title="Could not load your code" error={entry.error} onRetry={() => entry.refetch()} />;
  }
  if (pass && !pass.available) {
    return (
      <AppText variant="body" color={colors.muted}>
        {entryUnavailableMessage(pass.reason)}
      </AppText>
    );
  }
  if (!pass || isEntryCodeExpired(pass.expiresAt, now)) return <LoadingSkeleton lines={1} height={280} />;
  return <QRDisplay payload={pass.payload} expiresAt={pass.expiresAt} nowMs={now} />;
}
