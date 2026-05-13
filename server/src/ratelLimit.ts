const clients = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, max: number, windowMs = 60_000): boolean {
  const now = Date.now();
  let entry = clients.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    clients.set(key, entry);
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

// Периодическая очистка
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of clients.entries()) {
    if (now > val.resetAt) clients.delete(key);
  }
}, 60_000);