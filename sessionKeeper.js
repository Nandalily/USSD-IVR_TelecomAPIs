/**
 * sessionStore.js
 *
 * USSD is stateless per-request: the telco/gateway hits your webhook once
 * per keypress, with no memory of prior turns. YOU own the session state,
 * keyed by `sessionId` (given to you on every request by the gateway).
 *
 * This demo uses an in-memory Map, which is fine for local testing but
 * WRONG for production: if you run more than one server instance, or
 * restart the process mid-session, the session vanishes. In production
 * swap this for Redis (SETEX with a TTL matching the session timeout,
 * e.g. 60-180s) so any instance behind a load balancer can resume the
 * session and stale sessions self-expire.
 */

const sessions = new Map();
const SESSION_TTL_MS = 2 * 60 * 1000; // 2 minutes, mirrors typical telco USSD timeout

function getSession(sessionId) {
  const entry = sessions.get(sessionId);
  if (!entry) return null;
  if (Date.now() - entry.updatedAt > SESSION_TTL_MS) {
    sessions.delete(sessionId);
    return null;
  }
  return entry.state;
}

function setSession(sessionId, state) {
  sessions.set(sessionId, { state, updatedAt: Date.now() });
}

function clearSession(sessionId) {
  sessions.delete(sessionId);
}

module.exports = { getSession, setSession, clearSession };