import { timingSafeEqual } from "node:crypto";

// Limit repeated guesses on this instance. Never accept a code from the URL.
const failures = new Map();
export function dashboardStatus(req, now = Date.now()) {
  const expected = process.env.DASHBOARD_ACCESS_KEY?.trim();
  if (!expected) return 401;
  const address =
    (process.env.VERCEL && req.headers["x-vercel-forwarded-for"]) ||
    req.socket?.remoteAddress;
  const attempts = failures.get(address);
  if (attempts?.until > now && attempts.count >= 8) return 429;
  const key =
    req.headers["x-dashboard-key"] ||
    req.headers["X-Dashboard-Key"] ||
    req.headers["x-dashboard-access-key"];
  if (
    typeof key === "string" &&
    Buffer.byteLength(key) === Buffer.byteLength(expected) &&
    timingSafeEqual(Buffer.from(key), Buffer.from(expected))
  ) {
    failures.delete(address);
    return 200;
  }
  if (address) {
    if (attempts?.until > now) attempts.count++;
    else {
      for (const [ip, entry] of failures)
        if (entry.until <= now) failures.delete(ip);
      failures.set(address, { until: now + 60_000, count: 1 });
    }
  }
  return 401;
}
