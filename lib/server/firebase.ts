import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { firebaseConfig } from "../firebase-config";

/**
 * The server's own access to Firebase. FIREBASE_SERVICE_ACCOUNT holds the JSON
 * key from the Firebase console. It is a secret: it lives only in the host's
 * environment variables, never in this repository.
 */
export function firebase(): App {
  const existing = getApps().find((app) => app.name === "[DEFAULT]");
  if (existing) return existing;

  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (key) return initializeApp({ credential: cert(JSON.parse(key)) });
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId: firebaseConfig.projectId });
  }
  throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
}

/**
 * Remote Config has no emulator, and a publish reaches every phone. So a local
 * run has to name a stand-in server, and gets a credential Google would refuse.
 */
export function remoteConfigApp(): App {
  if (!process.env.FIRESTORE_EMULATOR_HOST) return firebase();
  if (!process.env.FIREBASE_REMOTE_CONFIG_URL_BASE) throw new Error("FIREBASE_REMOTE_CONFIG_URL_BASE is not set");
  const name = "local-remote-config";
  const credential = { getAccessToken: async () => ({ access_token: "local", expires_in: 3600 }) };
  return getApps().find((app) => app.name === name) ?? initializeApp({ projectId: firebaseConfig.projectId, credential }, name);
}
