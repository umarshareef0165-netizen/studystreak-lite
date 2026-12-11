// localStorage-first persistence: sessions, streaks, settings.
export type DayRecord = { date: string; focusMinutes: number; sessions: number };

const KEY = "studystreak-lite-v1";

export type Store = {
  days: Record<string, DayRecord>;
  totalSessions: number;
  goalMinutes: number;
  subject: string;
  goal: string;
  geminiKey: string;
};

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function loadStore(): Store {
  const fallback: Store = { days: {}, totalSessions: 0, goalMinutes: 120, subject: "Data Structures & Algorithms", goal: "", geminiKey: "" };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function saveStore(s: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ }
}

export function addFocusMinutes(store: Store, minutes: number): Store {
  const k = todayKey();
  const day = store.days[k] ?? { date: k, focusMinutes: 0, sessions: 0 };
  const next: Store = {
    ...store,
    days: { ...store.days, [k]: { date: k, focusMinutes: day.focusMinutes + minutes, sessions: day.sessions + 1 } },
    totalSessions: store.totalSessions + 1,
  };
  saveStore(next);
  return next;
}

export function currentStreak(days: Record<string, DayRecord>): number {
  let streak = 0;
  const d = new Date();
  // If today has no minutes yet, streak counts from yesterday.
  if (!days[todayKey(d)]?.focusMinutes) d.setDate(d.getDate() - 1);
  while (days[todayKey(d)]?.focusMinutes > 0) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function last14Days(days: Record<string, DayRecord>): { date: string; minutes: number }[] {
  const out: { date: string; minutes: number }[] = [];
  const d = new Date();
  for (let i = 13; i >= 0; i--) {
    const t = new Date(d);
    t.setDate(d.getDate() - i);
    const k = todayKey(t);
    out.push({ date: k.slice(5), minutes: days[k]?.focusMinutes ?? 0 });
  }
  return out;
}
