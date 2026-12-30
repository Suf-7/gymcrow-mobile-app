import type { ApiError } from '@/src/services/api/client';

export type DeskScan = {
  /** Made on the phone. Sending the same scan twice is one visit. */
  id: string;
  memberId: string;
  code: string;
  scannedAt: string;
};

/** The poster holds a link such as https://…/check-in?d=CODE. Returns CODE, or null for any other QR code. */
export function readDeskCode(value: string): string | null {
  const match = /^https?:\/\/[^/?#]+\/check-in\/?\?(?:[^#]*&)?d=([a-z0-9]{6,32})(?:[&#]|$)/i.exec(value.trim());
  return match ? match[1] : null;
}

export const isDeskCode = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9]{6,32}$/i.test(value);

/** True when the server never judged the scan, so it should be sent again later. */
export function shouldRetryScan(error: Pick<ApiError, 'status'>): boolean {
  return error.status === 0 || error.status === 401 || error.status === 429 || error.status >= 500;
}
