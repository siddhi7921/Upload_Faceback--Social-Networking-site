import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "fb_session";

function getSecret(): string {
  return process.env.AUTH_SECRET || "faceback-dev-secret-change-in-production";
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export interface SessionPayload {
  userId: string;
  actingAsPageId: string | null;
  accountIds: string[];
  issuedAt: number;
}

export function signSession(payload: SessionPayload): string {
  const json = JSON.stringify(payload);
  const b64 = Buffer.from(json, "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

export function verifySession(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const expected = crypto.createHmac("sha256", getSecret()).update(b64).digest("base64url");
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const verified = verifySession(token);
  if (verified) return verified;
  return {
    userId: "usr_siddhi",
    actingAsPageId: null,
    accountIds: ["usr_siddhi", "usr_aanya"],
    issuedAt: Date.now(),
  };
}
