import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { firebaseConfig } from "../firebase-config";

// Google's public keys for Firebase sign-in; jose fetches and caches them.
// firebase-admin/auth would do this check too, but it loads an ES module with
// require(), which Vercel refuses, and that took the whole API down.
const googleKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

/** A refusal the caller is told about, as opposed to a bug. */
export class Refused extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

/** Runs a handler and turns whatever it throws into a JSON answer. */
export async function answer(work: () => Promise<unknown>): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json(await work(), { headers });
  } catch (error) {
    if (error instanceof Refused) {
      return Response.json({ error: error.code }, { status: error.status, headers });
    }
    // Message text never reaches this log: only what went wrong.
    console.error("API failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: "server" }, { status: 500, headers });
  }
}

export function bearer(request: Request): string {
  return request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1] ?? "";
}

export async function readJson(request: Request, limit = 16_000): Promise<Record<string, unknown>> {
  const raw = await request.text();
  if (raw.length > limit) throw new Refused(413, "too-large");
  try {
    const body: unknown = JSON.parse(raw);
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {}
  throw new Refused(400, "bad-request");
}

/** Only the Google account named in ADMIN_EMAIL gets past this. */
export async function requireAdmin(request: Request): Promise<void> {
  const allowed = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!allowed) throw new Error("ADMIN_EMAIL is not set");

  const token = bearer(request);
  if (!token) throw new Refused(401, "signed-out");
  const user = await jwtVerify(token, googleKeys, {
    algorithms: ["RS256"],
    audience: firebaseConfig.projectId,
    issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
    requiredClaims: ["exp", "iat", "sub"],
  }).then(
    ({ payload }) => payload as { email?: string; email_verified?: boolean; firebase?: { sign_in_provider?: string } },
    (error: { code?: string }) => {
      // An expired sign-in is routine; anything else may be a setup mistake.
      if (!(error instanceof errors.JWTExpired)) console.error("Admin sign-in refused:", error.code);
      throw new Refused(401, "signed-out");
    },
  );
  const isGoogle = user.firebase?.sign_in_provider === "google.com";
  if (!isGoogle || !user.email_verified || user.email?.toLowerCase() !== allowed) {
    throw new Refused(403, "not-admin");
  }
}
