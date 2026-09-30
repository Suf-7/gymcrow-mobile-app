import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'gymflow.session';
const CHUNK = 1800;

export async function readToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return readWeb();
  }
  const count = await SecureStore.getItemAsync(`${KEY}.n`);
  if (!count) return SecureStore.getItemAsync(KEY);
  const parts = Number(count);
  if (!Number.isFinite(parts) || parts <= 0) return null;
  const chunks: string[] = [];
  for (let index = 0; index < parts; index += 1) {
    const chunk = await SecureStore.getItemAsync(`${KEY}.${index}`);
    if (chunk == null) return null;
    chunks.push(chunk);
  }
  return chunks.join('');
}

export async function saveToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    writeWeb(token);
    return;
  }
  await clearNative();
  const parts = Math.max(1, Math.ceil(token.length / CHUNK));
  await SecureStore.setItemAsync(`${KEY}.n`, String(parts));
  for (let index = 0; index < parts; index += 1) {
    await SecureStore.setItemAsync(`${KEY}.${index}`, token.slice(index * CHUNK, (index + 1) * CHUNK));
  }
}

export async function clearToken(): Promise<void> {
  if (Platform.OS === 'web') {
    clearWeb();
    return;
  }
  await clearNative();
}

async function clearNative() {
  const count = await SecureStore.getItemAsync(`${KEY}.n`);
  const parts = Number(count ?? 0);
  if (Number.isFinite(parts)) {
    for (let index = 0; index < parts; index += 1) {
      await SecureStore.deleteItemAsync(`${KEY}.${index}`);
    }
  }
  await SecureStore.deleteItemAsync(`${KEY}.n`).catch(() => undefined);
  await SecureStore.deleteItemAsync(KEY).catch(() => undefined);
}

function readWeb(): string | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(KEY);
}

function writeWeb(token: string) {
  localStorage.setItem(KEY, token);
}

function clearWeb() {
  localStorage.removeItem(KEY);
}
