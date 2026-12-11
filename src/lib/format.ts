/** Pure helpers, safe to use from both server and client components. */

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export const pad2 = (n: number) => String(n).padStart(2, "0");
