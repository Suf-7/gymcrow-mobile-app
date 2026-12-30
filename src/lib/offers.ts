import type { Offer } from '@/src/types/api';

function boundary(value: string, endOfDay: boolean): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    // No time zone: a plain date means that day where the member is, not in UTC.
    return Date.parse(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`);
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

/** What the member will actually send, rounded to the paisa the same way as the server. */
export function amountAfterOffer(amount: number, offer: Offer | undefined): number {
  if (!offer) return amount;
  const minor = Math.round(amount * 100);
  return (minor - Math.round((minor * offer.percentOff) / 100)) / 100;
}
