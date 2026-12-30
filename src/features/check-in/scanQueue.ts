import * as Crypto from 'expo-crypto';
import { shouldRetryScan, type DeskScan } from '@/src/lib/deskCode';
import { ApiError, api } from '@/src/services/api';
import { readJson, removeItem, writeJson } from '@/src/services/deviceStore';
import type { DeskCheckIn } from '@/src/types/api';

const KEY = 'gymflow.scans';
const MAX = 20;

export type ScanOutcome =
  | { state: 'recorded'; checkIn: DeskCheckIn }
  | { state: 'waiting' }
  | { state: 'refused'; message: string };

// One change at a time, or a send and a new scan could overwrite each other.
let last: Promise<unknown> = Promise.resolve();
function inOrder<T>(work: () => Promise<T>): Promise<T> {
  const next = last.then(work, work);
  last = next.catch(() => undefined);
  return next;
}

const read = async () => (await readJson<DeskScan[]>(KEY)) ?? [];
const write = (scans: DeskScan[]) => (scans.length ? writeJson(KEY, scans) : removeItem(KEY));

export async function waitingScans(memberId: string): Promise<DeskScan[]> {
  return (await read()).filter((scan) => scan.memberId === memberId);
}

/** Saves the scan before anything else, so closing the app cannot lose it. */
export function saveScan(memberId: string, code: string): Promise<DeskScan> {
  return inOrder(async () => {
    const scan = { id: Crypto.randomUUID(), memberId, code, scannedAt: new Date().toISOString() };
    await write([...(await read()), scan].slice(-MAX));
    return scan;
  });
}

/** Sends what is waiting, oldest first, and stops at the first connection problem. */
export function sendScans(memberId: string): Promise<Map<string, ScanOutcome>> {
  return inOrder(async () => {
    const outcomes = new Map<string, ScanOutcome>();
    for (const scan of await waitingScans(memberId)) {
      try {
        const checkIn = await api.deskCheckIn({
          id: scan.id,
          code: scan.code,
          scannedAt: scan.scannedAt,
          sentAt: new Date().toISOString(),
        });
        outcomes.set(scan.id, { state: 'recorded', checkIn });
      } catch (error) {
        if (!(error instanceof ApiError) || shouldRetryScan(error)) break;
        outcomes.set(scan.id, { state: 'refused', message: error.message });
      }
      await write((await read()).filter((item) => item.id !== scan.id));
    }
    return outcomes;
  });
}

export function forgetScans(memberId: string): Promise<void> {
  return inOrder(async () => write((await read()).filter((scan) => scan.memberId !== memberId)));
}
