import { getApps, initializeApp } from "firebase/app";
import { getAuth, type User } from "firebase/auth";
import { firebaseConfig } from "../../lib/firebase-config";
import { basePath } from "../../lib/site";

export const auth = () => getAuth(getApps()[0] ?? initializeApp(firebaseConfig));

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(`HTTP ${status} ${code}`);
  }
}

/** [path] is relative to /api/admin/. */
export async function api<T>(user: User, path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${basePath}/api/admin/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${await user.getIdToken()}` },
  });
  if (!response.ok) {
    const { error = "" } = await response.json().catch(() => ({}));
    throw new ApiError(response.status, error);
  }
  return response.json();
}

export const change = <T,>(user: User, body: Record<string, unknown>) =>
  api<T>(user, "app/", { method: "POST", body: JSON.stringify(body) });

/** What to tell the admin when saving an app setting did not work. */
export function saveProblem(error: unknown): string {
  const code = error instanceof ApiError ? error.code : "";
  const known: Record<string, string> = {
    "changed-meanwhile": "حد غيّر الإعدادات من Firebase في نفس اللحظة. جرّب تاني.",
    "not-on-store": "النسخة دي لسه مش على المتجر، فمحدش هيقدر ينزّلها.",
    "bad-version": "اكتب النسخة بالشكل ده: 1.0.4",
    "bad-link": "اللينك لازم يكون كامل ويبدأ بـ https://",
    "no-title": "اكتب عنوان بلغة واحدة على الأقل.",
    "bad-day": "أول يوم رمضان ده بقى قديم. حدّث الصفحة واختاره تاني.",
    "not-found": "Firebase ما بقاش محتفظ بالإعدادات دي.",
    "already-over": "معاد انتهاء البانر عدّى. اختار معاد جديد.",
    "signed-out": "الدخول انتهى. حدّث الصفحة وادخل تاني.",
  };
  return known[code] ?? "التغيير ما اتحفظش. جرّب تاني.";
}
