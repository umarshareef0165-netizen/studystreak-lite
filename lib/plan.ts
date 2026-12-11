// Deterministic daily study-plan generator (offline, no API key needed).
// If the user pastes their own Gemini API key in Settings (stored only in
// their browser localStorage), the app instead asks Gemini directly from the
// browser. No key is ever sent to our server — there is no server.

export type PlanBlock = { time: string; title: string; detail: string; minutes: number };

const TOPICS: Record<string, string[]> = {
  "Data Structures & Algorithms": [
    "Arrays & hashing drills (15 LeetCode-easy pattern reps)",
    "Two pointers + sliding window, timed set",
    "Binary search on answer, 3 problems",
    "Graph BFS/DFS traversal practice",
    "Dynamic programming: 1D patterns first",
    "Mock interview: 1 medium, out loud",
  ],
  "Web Development": [
    "Build one small component from scratch (no copy-paste)",
    "React hooks deep-dive: useEffect pitfalls",
    "Next.js routing + data fetching lab",
    "CSS layout clinic: flexbox vs grid rebuild",
    "Ship a tiny feature to a live project",
    "Debug session: fix 2 real bugs in your repo",
  ],
  "Machine Learning / AI": [
    "Re-implement one classic algorithm from scratch",
    "Read one paper section + write a 5-line summary",
    "Prompt-engineering lab: 3 agents, one task",
    "Dataset cleaning + EDA on a Kaggle set",
    "Fine-tune a tiny model and log the metrics",
    "Build a 1-page eval harness for your agent",
  ],
  "General / Exams": [
    "Active recall: flashcards, no peeking",
    "Past-paper questions, timed, then mark",
    "Teach-back: explain today's topic out loud",
    "Formula sheet rebuild from memory",
    "Weak-topic sprint: your lowest score first",
    "Mixed review of everything from this week",
  ],
};

export const FOCUS_PRESETS = [
  { label: "Sprint", focus: 25, rest: 5 },
  { label: "Deep work", focus: 50, rest: 10 },
  { label: "Marathon", focus: 90, rest: 15 },
];

function seededPick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

export function generatePlanLocal(subject: string, goal: string, minutes: number, dateSeed: number): PlanBlock[] {
  const topics = TOPICS[subject] ?? TOPICS["General / Exams"];
  const blocks: PlanBlock[] = [];
  const chunks = minutes >= 120 ? [50, 10, 50, 10, 40] : minutes >= 60 ? [25, 5, 25, 5, 20] : [25, 5, 20];
  let t = 9 * 60; // start 09:00
  let topicIdx = dateSeed;
  for (const m of chunks) {
    const isBreak = blocks.length % 2 === 1;
    const start = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    if (isBreak) {
      blocks.push({ time: start, title: "Break — move, water, eyes off screen", detail: "Stand up, stretch, no phone scrolling.", minutes: m });
    } else {
      const topic = seededPick(topics, topicIdx++);
      blocks.push({ time: start, title: topic, detail: `Goal today: ${goal || "make real progress"}. End with one written takeaway.`, minutes: m });
    }
    t += m;
  }
  return blocks;
}

export async function generatePlanGemini(apiKey: string, subject: string, goal: string, minutes: number): Promise<PlanBlock[]> {
  const prompt = `You are a study coach. Build a ${minutes}-minute daily study plan for a computer science student. Subject: ${subject}. Today's goal: ${goal || "make real progress"}. Reply ONLY as JSON: a list of blocks like [{"time":"09:00","title":"...","detail":"...","minutes":25}]. Include short breaks. Keep 4-7 blocks.`;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(apiKey)}`,
    { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 1024 } }) }
  );
  if (!res.ok) throw new Error(`Gemini API ${res.status}`);
  const data = await res.json();
  const text: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") ?? "";
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) throw new Error("Could not parse Gemini reply");
  return JSON.parse(match[0]) as PlanBlock[];
}
