interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const globalForRateLimit = globalThis as unknown as {
  adminLoginAttempts: Map<string, RateLimitEntry> | undefined;
};

const attemptStore =
  globalForRateLimit.adminLoginAttempts ?? new Map<string, RateLimitEntry>();
globalForRateLimit.adminLoginAttempts = attemptStore;

export function getRateLimitClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export function checkAdminLoginRateLimit(key: string): {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = attemptStore.get(key);

  if (!entry || now >= entry.resetAt) {
    if (entry) attemptStore.delete(key);
    return {
      allowed: true,
      remainingAttempts: MAX_ATTEMPTS,
      retryAfterSeconds: 0,
    };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - entry.count,
    retryAfterSeconds: 0,
  };
}

export function recordFailedAdminLogin(key: string): {
  remainingAttempts: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const existing = attemptStore.get(key);

  if (!existing || now >= existing.resetAt) {
    const entry: RateLimitEntry = { count: 1, resetAt: now + WINDOW_MS };
    attemptStore.set(key, entry);
    return {
      remainingAttempts: MAX_ATTEMPTS - 1,
      retryAfterSeconds: Math.ceil(WINDOW_MS / 1000),
    };
  }

  existing.count += 1;
  attemptStore.set(key, existing);

  return {
    remainingAttempts: Math.max(0, MAX_ATTEMPTS - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function clearAdminLoginRateLimit(key: string): void {
  attemptStore.delete(key);
}
