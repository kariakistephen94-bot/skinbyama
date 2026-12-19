export const isEmail = (s: unknown): s is string => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim()) && s.length < 200;
export const str = (s: unknown, max = 300) => (typeof s === "string" ? s.trim().slice(0, max) : "");
