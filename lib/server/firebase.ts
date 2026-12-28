import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { firebaseConfig } from "../firebase-config";

/**
 * The server's own access to Firebase. FIREBASE_SERVICE_ACCOUNT holds the JSON
 * key from the Firebase console. It is a secret: it lives only in the host's
 * environment variables, never in this repository.
 */
export function firebase(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (key) return initializeApp({ credential: cert(JSON.parse(key)) });
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId: firebaseConfig.projectId });
  }
  throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
}
