# Devpost submission draft — StudyStreak Lite (SourceHacks V1)
> DRAFT ONLY — NOT SUBMITTED. Umar must record the demo video, push the repo to GitHub, and file this on Devpost himself (or give the GO with the video link).

- **Event:** SourceHacks V1 — https://sourcehacksv1.devpost.com/
- **Deadline:** Sat Dec 12, 2:00 PM PT / Sun Dec 13, 3:00 AM PKT
- **Team:** Solo — Umar Shareef
- **Live app:** https://studystreak-lite-fd0eszh8v-umarshareef0165-7088s-projects.vercel.app
- **GitHub repo:** [TO BE CREATED — push `~/workspace/sourcehacks-2026/studystreak-lite/` to github.com/umarshareef0165-netizen/studystreak-lite]
- **Demo video:** [TO BE RECORDED — 2–5 min, see DEMO-VIDEO-SCRIPT.md]

## Title
**StudyStreak Lite — Focus timer, streaks & a daily study plan that actually gets done**

## Tagline
A single-page focus timer + streak tracker that turns "I'll study today" into a timed plan and a streak you don't want to break.

## Description (for the Devpost "What it does" field)
StudyStreak Lite is a zero-setup study companion for students who keep planning and never starting:

- **Focus timer** with Sprint (25 min), Deep work (50 min) and Marathon (90 min) presets. Finish a block and it logs itself automatically, then starts your break — no manual tracking, no lost sessions.
- **Streak tracker** that makes consistency visible: current streak, today's minutes vs your daily goal, all-time focus time, and a 14-day chart. A streak day needs just one focused minute, so the habit survives busy days.
- **Daily study plan** generated for your subject and goal — timed focus blocks interleaved with real breaks. An offline planner works with no key at all; paste your own Gemini API key in Settings and Gemini writes the plan instead, directly from your browser.
- **localStorage-first:** no account, no server, no tracking. Your data lives in your browser; clearing browser data resets it.

Built with Next.js 14, TypeScript and Tailwind CSS, deployed on Vercel. Everything on this page was built during the 24-hour SourceHacks window (Dec 11, 2:00 PM PT – Dec 12, 2:00 PM PT).

## Inspiration
I built StudyStreak for the Pi Next Hackathon and kept coming back to the same problem: students don't need another planner, they need the smallest possible loop — sit down, focus, see the streak grow. StudyStreak Lite is that loop, stripped to one page.

## What I learned
- Timer state + persistence is the whole product: if logging a session costs a click, people stop logging.
- Honest labelling matters: the offline plan is labelled "offline", the Gemini plan is labelled "Gemini" — the user always knows which one they're looking at.

## What's next
- Sync streaks across devices (optional Supabase account), weekly review summaries, and subject-specific plan templates (e.g. interview prep, exam countdown).

## Built with
Next.js, TypeScript, Tailwind CSS, Vercel, Gemini API (optional, user key)

## Try it out
Live link above — open it, press Start focus, and watch the streak counter. No sign-up.
