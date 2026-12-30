import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// SecureStore keeps small values only, so longer ones are split.
const CHUNK = 1800;

export async function readItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  }
  const count = await SecureStore.getItemAsync(`${key}.n`);
  if (!count) return SecureStore.getItemAsync(key);
  const parts = Number(count);
  if (!Number.isFinite(parts) || parts <= 0) return null;
  const chunks: string[] = [];
  for (let index = 0; index < parts; index += 1) {
    const chunk = await SecureStore.getItemAsync(`${key}.${index}`);
    if (chunk == null) return null;
    chunks.push(chunk);
  }
  return chunks.join('');
}

export async function writeItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }
  await clearNative(key);
  const parts = Math.max(1, Math.ceil(value.length / CHUNK));
  for (let index = 0; index < parts; index += 1) {
    await SecureStore.setItemAsync(`${key}.${index}`, value.slice(index * CHUNK, (index + 1) * CHUNK));
  }
  await SecureStore.setItemAsync(`${key}.n`, String(parts));
}

export async function removeItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }
  await clearNative(key);
}

async function clearNative(key: string) {
  const count = await SecureStore.getItemAsync(`${key}.n`);
  const parts = Number(count ?? 0);
  if (Number.isFinite(parts)) {
    for (let index = 0; index < parts; index += 1) {
      await SecureStore.deleteItemAsync(`${key}.${index}`);
    }
  }
  await SecureStore.deleteItemAsync(`${key}.n`).catch(() => undefined);
  await SecureStore.deleteItemAsync(key).catch(() => undefined);
}

/** Reads JSON saved with `writeJson`. Anything unreadable counts as missing. */
export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const value = await readItem(key);
    return value ? (JSON.parse(decodeURIComponent(value)) as T) : null;
  } catch {
    return null;
  }
}

/** Encoded so names in any script still fit SecureStore's limit, which counts bytes. */
export async function writeJson(key: string, value: unknown): Promise<void> {
  await writeItem(key, encodeURIComponent(JSON.stringify(value)));
}
