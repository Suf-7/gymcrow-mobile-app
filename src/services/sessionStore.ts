import { readItem, readJson, removeItem, writeItem, writeJson } from '@/src/services/deviceStore';
import type { MemberProfile } from '@/src/types/api';

const TOKEN = 'gymcrow.session';
const PROFILE = 'gymcrow.profile';

export const readToken = () => readItem(TOKEN);
export const saveToken = (token: string) => writeItem(TOKEN, token);

/** The last profile we saw, so the app can open without a connection. */
export const readProfile = () => readJson<MemberProfile>(PROFILE);
export const saveProfile = (profile: MemberProfile) => writeJson(PROFILE, profile);

export async function clearSession(): Promise<void> {
  await removeItem(TOKEN);
  await removeItem(PROFILE);
}
