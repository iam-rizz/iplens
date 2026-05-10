type Item = { value: unknown; expires: number };
const store = new Map<string, Item>();

export function getCache<T>(key: string): T | null {
  const item = store.get(key);
  if (!item) return null;
  if (Date.now() > item.expires) {
    store.delete(key);
    return null;
  }
  return item.value as T;
}

export function setCache(key: string, value: unknown, ttlMs = 1000 * 60 * 60 * 6) {
  store.set(key, { value, expires: Date.now() + ttlMs });
}
