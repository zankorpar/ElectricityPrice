/** Returns the session ID from localStorage, creating one if it doesn't exist */
export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("session_id", id);
  }
  return id;
}

/** Lightweight country lookup via a free IP-geo API (server-side only) */
export async function getCountryFromIp(ip: string): Promise<string | null> {
  // Skip private/loopback addresses
  if (!ip || ip === "127.0.0.1" || ip.startsWith("192.168") || ip.startsWith("10.")) {
    return null;
  }
  try {
    const res = await fetch(`https://ip-api.com/json/${ip}?fields=countryCode`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.countryCode ?? null;
  } catch {
    return null;
  }
}
