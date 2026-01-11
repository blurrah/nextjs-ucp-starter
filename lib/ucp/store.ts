import { Checkout } from "./types";
import { SESSION_EXPIRY_HOURS } from "./config";

// In-memory store for checkout sessions (demo purposes only)
const sessions = new Map<string, Checkout>();

// Cleanup expired sessions periodically
function cleanupExpiredSessions() {
  const now = new Date();
  for (const [id, session] of sessions.entries()) {
    if (new Date(session.expires_at) < now) {
      sessions.delete(id);
    }
  }
}

// Run cleanup every 30 minutes
if (typeof setInterval !== "undefined") {
  setInterval(cleanupExpiredSessions, 30 * 60 * 1000);
}

export function createSession(session: Checkout): Checkout {
  sessions.set(session.id, session);
  return session;
}

export function getSession(id: string): Checkout | undefined {
  const session = sessions.get(id);
  if (session && new Date(session.expires_at) < new Date()) {
    sessions.delete(id);
    return undefined;
  }
  return session;
}

export function updateSession(
  id: string,
  updates: Partial<Checkout>
): Checkout | undefined {
  const session = sessions.get(id);
  if (!session) return undefined;

  const updated: Checkout = {
    ...session,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  sessions.set(id, updated);
  return updated;
}

export function deleteSession(id: string): boolean {
  return sessions.delete(id);
}

export function listSessions(): Checkout[] {
  cleanupExpiredSessions();
  return Array.from(sessions.values());
}

export function calculateExpiryTime(): string {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + SESSION_EXPIRY_HOURS);
  return expiry.toISOString();
}
