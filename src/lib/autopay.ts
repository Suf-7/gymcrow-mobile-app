import type { AutopaySettings } from '@/src/types/api';

export function canEnableAutopay(input: {
  consent: boolean;
  amount: number | null;
  frequency: string | null;
  nextChargeOn: string | null;
}): boolean {
  return Boolean(
    input.consent &&
      input.amount != null &&
      input.amount > 0 &&
      input.frequency &&
      input.nextChargeOn,
  );
}

export function withdrawAutopay(current: AutopaySettings): AutopaySettings {
  return {
    ...current,
    enabled: false,
    consentedAt: null,
  };
}
