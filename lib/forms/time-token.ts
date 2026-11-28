import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Time-to-submit check for public forms on cached pages (blog comments). The form
 * asks for a token when it is first used (server action), and submits it back:
 * an HMAC-signed issue time. Too fast (< MIN) means a bot filled it in; too old
 * (> MAX) or a bad signature means a replayed/forged token.
 */
const MIN_MS = 3_000;
const MAX_MS = 2 * 60 * 60_000;

function key(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("[form-token] BETTER_AUTH_SECRET is not set");
  return createHmac("sha256", secret).update("form-time-token:v1").digest("hex");
}

const sign = (payload: string) => createHmac("sha256", key()).update(payload).digest("base64url");

export function issueFormToken(scope: string, now = Date.now()): string {
  const payload = `${scope}.${now}`;
  return `${now}.${sign(payload)}`;
}

export type FormTokenCheck = "ok" | "too-fast" | "expired" | "invalid";

export function checkFormToken(scope: string, token: string, now = Date.now()): FormTokenCheck {
  const [issued, mac] = token.split(".");
  const at = Number(issued);
  if (!issued || !mac || !Number.isSafeInteger(at)) return "invalid";
  const expected = Buffer.from(sign(`${scope}.${at}`));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return "invalid";
  const age = now - at;
  if (age < MIN_MS) return "too-fast";
  if (age > MAX_MS) return "expired";
  return "ok";
}
