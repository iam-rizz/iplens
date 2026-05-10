const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = 60, windowMs = 60_000) {
  const now = Date.now();
  const current = hits.get(key);

  if (!current || now > current.reset) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1, reset: now + windowMs };
  }

  if (current.count >= limit) {
    return { ok: false, remaining: 0, reset: current.reset };
  }

  current.count += 1;
  return { ok: true, remaining: limit - current.count, reset: current.reset };
}
