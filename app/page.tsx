"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { FOCUS_PRESETS, generatePlanGemini, generatePlanLocal, type PlanBlock } from "../lib/plan";
import { addFocusMinutes, currentStreak, last14Days, loadStore, saveStore, todayKey, type Store } from "../lib/store";

const SUBJECTS = ["Data Structures & Algorithms", "Web Development", "Machine Learning / AI", "General / Exams"];

function fmt(s: number) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function Home() {
  const [store, setStore] = useState<Store | null>(null);
  const [preset, setPreset] = useState(FOCUS_PRESETS[0]);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [plan, setPlan] = useState<PlanBlock[] | null>(null);
  const [planSource, setPlanSource] = useState<"local" | "gemini" | null>(null);
  const [planError, setPlanError] = useState("");
  const [planLoading, setPlanLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const s = loadStore();
    setStore(s);
    setKeyInput(s.geminiKey);
    const seed = Number(todayKey().replaceAll("-", ""));
    setPlan(generatePlanLocal(s.subject, s.goal, s.goalMinutes, seed));
    setPlanSource("local");
  }, []);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [running]);

  useEffect(() => {
    if (secondsLeft !== 0 || !store) return;
    setRunning(false);
    audioRef.current?.play().catch(() => {});
    if (mode === "focus") {
      const next = addFocusMinutes(store, preset.focus);
      setStore(next);
      setMode("break");
      setSecondsLeft(preset.rest * 60);
    } else {
      setMode("focus");
      setSecondsLeft(preset.focus * 60);
    }
  }, [secondsLeft, mode, preset, store]);

  const streak = useMemo(() => (store ? currentStreak(store.days) : 0), [store]);
  const today = store?.days[todayKey()];
  const week = useMemo(() => (store ? last14Days(store.days) : []), [store]);
  const totalMinutes = useMemo(() => (store ? Object.values(store.days).reduce((a, d) => a + d.focusMinutes, 0) : 0), [store]);
  const progress = today ? Math.min(100, Math.round((today.focusMinutes / (store?.goalMinutes ?? 120)) * 100)) : 0;

  function pickPreset(p: (typeof FOCUS_PRESETS)[number]) {
    setPreset(p);
    setRunning(false);
    setMode("focus");
    setSecondsLeft(p.focus * 60);
  }

  async function regenPlan(useGemini: boolean) {
    if (!store) return;
    setPlanError("");
    if (useGemini && !store.geminiKey) { setPlanError("Paste your Gemini API key in Settings first — it never leaves your browser."); return; }
    if (useGemini) {
      setPlanLoading(true);
      try {
        const blocks = await generatePlanGemini(store.geminiKey, store.subject, store.goal, store.goalMinutes);
        setPlan(blocks); setPlanSource("gemini");
      } catch (e) {
        setPlanError(`Gemini failed (${e instanceof Error ? e.message : "unknown"}). Showing the offline plan instead.`);
        const seed = Number(todayKey().replaceAll("-", ""));
        setPlan(generatePlanLocal(store.subject, store.goal, store.goalMinutes, seed)); setPlanSource("local");
      } finally { setPlanLoading(false); }
    } else {
      const seed = Number(todayKey().replaceAll("-", ""));
      setPlan(generatePlanLocal(store.subject, store.goal, store.goalMinutes, seed)); setPlanSource("local");
    }
  }

  function updateStore(patch: Partial<Store>) {
    if (!store) return;
    const next = { ...store, ...patch };
    saveStore(next); setStore(next);
  }

  if (!store) return <main className="p-8 text-slate-400">Loading your streak…</main>;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=" preload="auto" />
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">🔥 StudyStreak <span className="text-emerald-400">Lite</span></h1>
          <p className="mt-1 text-slate-400">Focus timer + streak tracker + a daily study plan. Your data never leaves your browser.</p>
        </div>
        <button onClick={() => setShowSettings((v) => !v)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800">
          ⚙️ Settings
        </button>
      </header>

      {showSettings && (
        <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <h2 className="font-semibold">Settings</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-slate-300">Subject
              <select value={store.subject} onChange={(e) => updateStore({ subject: e.target.value })} className="mt-1 w-full rounded-lg bg-slate-800 px-3 py-2 text-slate-100">
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="text-sm text-slate-300">Daily goal (minutes)
              <input type="number" min={15} max={480} step={15} value={store.goalMinutes} onChange={(e) => updateStore({ goalMinutes: Number(e.target.value) || 120 })} className="mt-1 w-full rounded-lg bg-slate-800 px-3 py-2 text-slate-100" />
            </label>
            <label className="text-sm text-slate-300 sm:col-span-2">Today&apos;s goal (one line)
              <input value={store.goal} onChange={(e) => updateStore({ goal: e.target.value })} placeholder="e.g. finish graphs chapter + 5 problems" className="mt-1 w-full rounded-lg bg-slate-800 px-3 py-2 text-slate-100" />
            </label>
            <label className="text-sm text-slate-300 sm:col-span-2">Gemini API key (optional — enables AI plans; stored only in this browser)
              <input type="password" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} onBlur={() => updateStore({ geminiKey: keyInput.trim() })} placeholder="AIza… (get one free at Google AI Studio)" className="mt-1 w-full rounded-lg bg-slate-800 px-3 py-2 text-slate-100" />
            </label>
          </div>
          <p className="mt-2 text-xs text-slate-500">Without a key, plans are generated offline by a built-in planner and labelled as such. No key is ever sent to any server we run — there is no server.</p>
        </section>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 md:col-span-2">
          <div className="flex flex-wrap gap-2">
            {FOCUS_PRESETS.map((p) => (
              <button key={p.label} onClick={() => pickPreset(p)}
                className={`rounded-full px-4 py-1.5 text-sm ${preset.label === p.label ? "bg-emerald-500 text-slate-950 font-semibold" : "bg-slate-800 hover:bg-slate-700"}`}>
                {p.label} · {p.focus}m
              </button>
            ))}
          </div>
          <p className="mt-6 text-center text-sm uppercase tracking-widest text-slate-400">{mode === "focus" ? "Focus — no distractions" : "Break — breathe"}</p>
          <p className="text-center text-7xl font-extrabold tabular-nums tracking-tight" data-testid="timer">{fmt(secondsLeft)}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${100 - (secondsLeft / ((mode === "focus" ? preset.focus : preset.rest) * 60)) * 100}%` }} />
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => setRunning((v) => !v)} className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 hover:bg-emerald-400">
              {running ? "⏸ Pause" : "▶ Start focus"}
            </button>
            <button onClick={() => { setRunning(false); setMode("focus"); setSecondsLeft(preset.focus * 60); }} className="rounded-lg border border-slate-700 px-4 py-3 hover:bg-slate-800">Reset</button>
            <button onClick={() => { if (store) setStore(addFocusMinutes(store, preset.focus)); }} className="rounded-lg border border-slate-700 px-4 py-3 hover:bg-slate-800" title="Log a completed session manually">+ Log {preset.focus}m</button>
          </div>
          <p className="mt-3 text-center text-xs text-slate-500">Finishing a focus block automatically logs it and starts your break.</p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="font-semibold">Your streak</h2>
          <p className="mt-2 text-5xl font-extrabold">{streak} <span className="text-xl text-slate-400">{streak === 1 ? "day" : "days"}</span></p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-400">Today</dt><dd className="font-semibold">{today?.focusMinutes ?? 0} min · {today?.sessions ?? 0} sessions</dd></div>
            <div className="flex justify-between"><dt className="text-slate-400">Daily goal</dt><dd className="font-semibold">{store.goalMinutes} min ({progress}%)</dd></div>
            <div className="flex justify-between"><dt className="text-slate-400">All-time focus</dt><dd className="font-semibold">{totalMinutes} min</dd></div>
            <div className="flex justify-between"><dt className="text-slate-400">Total sessions</dt><dd className="font-semibold">{store.totalSessions}</dd></div>
          </dl>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-amber-400" style={{ width: `${progress}%` }} /></div>
          <h3 className="mt-5 text-sm font-semibold text-slate-300">Last 14 days</h3>
          <div className="mt-2 flex h-16 items-end gap-1">
            {week.map((d) => (
              <div key={d.date} title={`${d.date}: ${d.minutes} min`} className="flex-1 rounded-t bg-emerald-500/80" style={{ height: `${Math.max(4, Math.min(100, (d.minutes / Math.max(30, store.goalMinutes)) * 100))}%`, opacity: d.minutes ? 1 : 0.25 }} />
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">Bars show minutes per day; faded = rest day. A streak day needs &gt; 0 focused minutes.</p>
        </section>
      </div>

      <section className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">📋 Today&apos;s study plan — {store.subject}</h2>
          <div className="flex gap-2">
            <button onClick={() => regenPlan(false)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800">↻ Offline plan</button>
            <button onClick={() => regenPlan(true)} disabled={planLoading} className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
              {planLoading ? "Asking Gemini…" : "✨ Generate with Gemini"}
            </button>
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {planSource === "gemini" ? "Generated by Gemini (your key, your browser)." : "Generated offline by the built-in planner — no AI call. Add a Gemini key in Settings for AI plans."}
        </p>
        {planError && <p className="mt-2 rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">{planError}</p>}
        <ol className="mt-4 space-y-3">
          {plan?.map((b, i) => (
            <li key={i} className="flex gap-3 rounded-lg bg-slate-800/60 p-3">
              <span className="w-14 shrink-0 font-mono text-sm text-emerald-400">{b.time}</span>
              <div>
                <p className="font-semibold">{b.title} <span className="ml-1 text-xs font-normal text-slate-400">· {b.minutes} min</span></p>
                <p className="text-sm text-slate-400">{b.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-8 text-center text-xs text-slate-500">
        StudyStreak Lite · built for SourceHacks V1 (Dec 11–12, 2026) by Umar Shareef · localStorage-first — clear your browser data to reset.
      </footer>
    </main>
  );
}
