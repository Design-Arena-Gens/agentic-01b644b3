"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AshDashboard from "../components/AshDashboard";
import QuoteArchive from "../components/QuoteArchive";
import Timer, { TimerSession } from "../components/Timer";

const STORAGE_KEY = "kodō-session-history";

export default function Home() {
  const [sessions, setSessions] = useState<TimerSession[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as TimerSession[];
        setSessions(
          parsed
            .filter(
              (session) =>
                typeof session?.id === "string" &&
                typeof session?.duration === "number" &&
                typeof session?.startedAt === "string" &&
                typeof session?.endedAt === "string"
            )
            .sort(
              (a, b) =>
                new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime()
            )
        );
      }
    } catch (error) {
      console.warn("Unable to parse session history", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 60)));
  }, [sessions]);

  const handleSessionComplete = useCallback((session: TimerSession) => {
    setSessions((prev) => [session, ...prev]);
  }, []);

  const totalMinutes = useMemo(
    () =>
      sessions.reduce((acc, session) => acc + Math.round(session.duration / 60), 0),
    [sessions]
  );

  return (
    <main>
      <div className="hero">
        <div>
          <h1 className="hero-title">Kōdō Focus Timer</h1>
          <p className="hero-subtitle">
            Anchor your work in mindful ritual. Light a virtual incense stick,
            focus until it settles into ash, and close with a resonant chime.
          </p>
        </div>
        <div className="hero-meta">
          <span className="meta-label">Total minutes preserved in ash</span>
          <span className="meta-value">{totalMinutes}</span>
        </div>
      </div>

      <div className="grid">
        <Timer onSessionComplete={handleSessionComplete} />
        <AshDashboard sessions={sessions} />
        <QuoteArchive />
      </div>
    </main>
  );
}
