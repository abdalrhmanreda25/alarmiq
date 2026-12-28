/** Same order the app uses: 1.0.10 comes after 1.0.9. */
export function compareVersions(a: string, b: string): number {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference) return difference;
  }
  return 0;
}

export const isVersion = (value: string) => /^\d{1,4}(\.\d{1,4}){1,3}$/.test(value);
