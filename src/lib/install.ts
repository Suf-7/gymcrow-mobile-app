export const APK_URL = 'https://github.com/Suf-7/gymflow-mobile-app/releases/latest/download/GymCrow.apk';
export const LATEST_RELEASE_URL = 'https://api.github.com/repos/Suf-7/gymflow-mobile-app/releases/latest';

export type Phone = 'android' | 'iphone' | 'computer';

/** iPads report themselves as Macs, so touch support tells them apart. */
export function phoneFrom(userAgent: string, touchPoints: number): Phone {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && touchPoints > 1)) return 'iphone';
  return 'computer';
}

/** Browsers inside other apps, such as Instagram, cannot install anything. */
export function isInAppBrowser(userAgent: string): boolean {
  return /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Snapchat|; wv\)/i.test(userAgent);
}
