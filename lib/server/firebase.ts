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
 * For what reaches every phone: Remote Config and notifications. Neither has
 * an emulator, so a local run gets a credential Google refuses.
 */
export function broadcastApp(): App {
  if (!process.env.FIRESTORE_EMULATOR_HOST) return firebase();
  const name = "local-broadcast";
  const credential = { getAccessToken: async () => ({ access_token: "local", expires_in: 3600 }) };
  return getApps().find((app) => app.name === name) ?? initializeApp({ projectId: firebaseConfig.projectId, credential }, name);
}

/** A local run also has to name a stand-in server for Remote Config. */
export function remoteConfigApp(): App {
  if (process.env.FIRESTORE_EMULATOR_HOST && !process.env.FIREBASE_REMOTE_CONFIG_URL_BASE) {
    throw new Error("FIREBASE_REMOTE_CONFIG_URL_BASE is not set");
  }
  return broadcastApp();
}
