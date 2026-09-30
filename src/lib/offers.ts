import type { Offer } from '@/src/types/api';

function boundary(value: string, endOfDay: boolean): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return Date.parse(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`);
  }
  return Date.parse(value);
}

export function selectableOffers(offers: Offer[], now: Date): Offer[] {
  const time = now.getTime();
  return offers.filter((offer) => {
    if (!offer.eligible) return false;
    const start = boundary(offer.startsOn, false);
    const end = boundary(offer.endsOn, true);
    return Number.isFinite(start) && Number.isFinite(end) && time >= start && time <= end;
  });
}
