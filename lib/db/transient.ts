/**
 * Errors that mean "the connection went away", not "the query is wrong": Neon
 * closes idle connections when the compute suspends or the pooler recycles them,
 * and the long-lived server's pool may hand one out before noticing. Safe to retry
 * once on a fresh connection.
 */
const TRANSIENT_CODES = new Set(["ECONNRESET", "ETIMEDOUT", "EPIPE", "57P01", "57P03", "08006", "08003", "P1001", "P1017"]);
const TRANSIENT_MESSAGE = /connection terminated|connection (?:was )?closed|server closed the connection|timeout exceeded when trying to connect|ECONNRESET|socket hang up/i;

export function isTransientDbError(error: unknown): boolean {
  for (let e = error, depth = 0; e && depth < 4; depth++) {
    if (typeof e !== "object") return false;
    const { code, message, cause } = e as { code?: unknown; message?: unknown; cause?: unknown };
    if (typeof code === "string" && TRANSIENT_CODES.has(code)) return true;
    if (typeof message === "string" && TRANSIENT_MESSAGE.test(message)) return true;
    e = cause;
  }
  return false;
}
