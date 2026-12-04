// src/lib.js
export const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);

export const readJSON = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

export const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();

export const hSet = (weight, reps, notes = "") => ({ id: uid(), weight, reps, notes, done: true });
export const hEx = (name, sets) => ({ id: uid(), name, sets });
export const tSet = (weight, reps, notes = "") => ({ weight, reps, notes });
export const tEx = (name, sets) => ({ name, sets });