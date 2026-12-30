/// <reference types="jest" />
import { readDeskCode, shouldRetryScan } from '@/src/lib/deskCode';
import { isInAppBrowser, phoneFrom } from '@/src/lib/install';
import { ApiError, api } from '@/src/services/api';
import { forgetScans, saveScan, sendScans, waitingScans } from '@/src/features/check-in/scanQueue';

const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => mockStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    if (value.length > 2048) throw new Error('too long');
    mockStore.set(key, value);
  },
  deleteItemAsync: async (key: string) => {
    mockStore.delete(key);
  },
}));
let mockId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `scan-${(mockId += 1)}` }));

const visit = { id: 'v', checkedInAt: '2027-01-01T10:00:00Z', alreadyCheckedIn: false };
const offline = () => new ApiError('Network error.', 0, 'network');

describe('front desk code', () => {
  it('reads only the check-in poster', () => {
    expect(readDeskCode('https://gymflow-member.vercel.app/check-in?d=ab12cd34ef')).toBe('ab12cd34ef');
    expect(readDeskCode(' https://x.test/check-in?gym=1&d=ab12cd34ef#a ')).toBe('ab12cd34ef');
    for (const other of ['FGC:abcdef', 'https://x.test/install?gym=DEMO24', 'https://x.test/check-in?d=', 'https://x.test/check-in?d=a b', '']) {
      expect(readDeskCode(other)).toBeNull();
    }
  });

  it('keeps a scan only when the gym never judged it', () => {
    expect([0, 401, 429, 500, 503].every((status) => shouldRetryScan({ status }))).toBe(true);
    expect([400, 403, 409, 422].some((status) => shouldRetryScan({ status }))).toBe(false);
  });
});

describe('saved scans', () => {
  const send = jest.spyOn(api, 'deskCheckIn');
  beforeEach(() => {
    mockStore.clear();
    send.mockReset();
  });

  it('waits offline, then sends every scan once with its original time', async () => {
    send.mockRejectedValue(offline());
    const first = await saveScan('me', 'code-1');
    const second = await saveScan('me', 'code-1');
    expect((await sendScans('me')).size).toBe(0);
    expect(send).toHaveBeenCalledTimes(1); // stops at the first connection problem
    expect(await waitingScans('me')).toHaveLength(2);

    send.mockReset().mockResolvedValue(visit);
    const [outcomes, repeat] = await Promise.all([sendScans('me'), sendScans('me')]);
    expect([...outcomes.keys()]).toEqual([first.id, second.id]);
    expect(repeat.size).toBe(0);
    expect(send.mock.calls.map(([body]) => [body.id, body.scannedAt])).toEqual([
      [first.id, first.scannedAt],
      [second.id, second.scannedAt],
    ]);
    expect(await waitingScans('me')).toHaveLength(0);
  });

  it('drops a refused scan and carries on with the next', async () => {
    const [bad, good] = [await saveScan('me', 'old'), await saveScan('me', 'new')];
    send.mockRejectedValueOnce(new ApiError('Not the current code.', 409, 'wrong_desk_code')).mockResolvedValueOnce(visit);
    const outcomes = await sendScans('me');
    expect(outcomes.get(bad.id)).toEqual({ state: 'refused', message: 'Not the current code.' });
    expect(outcomes.get(good.id)).toEqual({ state: 'recorded', checkIn: visit });
    expect(await waitingScans('me')).toHaveLength(0);
  });

  it('never sends one member’s scan as another, and survives many scans', async () => {
    for (let count = 0; count < 25; count += 1) await saveScan('me', 'code-1');
    await saveScan('other', 'code-1');
    expect(await waitingScans('me')).toHaveLength(19); // the newest 20 are kept
    send.mockResolvedValue(visit);
    expect((await sendScans('other')).size).toBe(1);
    await forgetScans('me');
    expect(mockStore.size).toBe(0);
  });
});

describe('install page', () => {
  it('knows which steps to show', () => {
    expect(phoneFrom('Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/140', 5)).toBe('android');
    expect(phoneFrom('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe('iphone');
    expect(phoneFrom('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('iphone');
    expect(phoneFrom('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe('computer');
    expect(isInAppBrowser('Mozilla/5.0 (iPhone) Instagram 300')).toBe(true);
  });
});
