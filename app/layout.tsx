import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyStreak Lite — Focus timer, streaks & daily study plan",
  description:
    "A single-page focus timer + streak tracker with a Gemini-generated daily study plan. Built in 24 hours for SourceHacks V1. Your data stays in your browser.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen">{children}</body>
    </html>
  );
}
