export function createIdempotencyKey(randomUUID: () => string): string {
  const key = randomUUID().trim();
  if (!key) {
    throw new Error('Could not create a payment reference.');
  }
  return key;
}

export function reuseIdempotencyKey(key: string): string {
  return key;
}
