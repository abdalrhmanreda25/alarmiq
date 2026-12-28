/**
 * Identifies the Firebase project to the admin page's Google sign-in. These
 * values are public by design and open nothing: Firestore refuses every direct
 * request (firestore.rules), and the server checks who is signed in.
 */
export const firebaseConfig = {
  projectId: "alarmiq-1d36b",
  appId: "1:862639251372:web:aabcd21276d62b2820a409",
  apiKey: "AIzaSyAdzkN7ka3dIeS8vSXd2fP9ZFb9bIjyeS8",
  authDomain: "alarmiq-1d36b.firebaseapp.com",
};
