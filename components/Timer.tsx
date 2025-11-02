"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type TimerSession = {
  id: string;
  duration: number;
  startedAt: string;
  endedAt: string;
};

type TimerProps = {
  onSessionComplete: (session: TimerSession) => void;
};

const DURATIONS = [
  { label: "10 min", value: 10 * 60 },
  { label: "20 min", value: 20 * 60 },
  { label: "30 min", value: 30 * 60 },
  { label: "45 min", value: 45 * 60 }
];

const formatTime = (seconds: number) => {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(clamped % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
};

const Timer = ({ onSessionComplete }: TimerProps) => {
  const [selectedDuration, setSelectedDuration] = useState(DURATIONS[1].value);
  const [remaining, setRemaining] = useState(DURATIONS[1].value);
  const [running, setRunning] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimestampRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sessionStartRef = useRef<Date | null>(null);

  const progress = useMemo(() => {
    if (!selectedDuration) return 0;
    return 1 - Math.max(remaining, 0) / selectedDuration;
  }, [selectedDuration, remaining]);

  useEffect(() => {
    if (!running) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const step = (timestamp: number) => {
      if (startTimestampRef.current === null) {
        startTimestampRef.current = timestamp - (selectedDuration - remaining) * 1000;
      }
      const elapsed = (timestamp - startTimestampRef.current) / 1000;
      const newRemaining = Math.max(selectedDuration - elapsed, 0);
      setRemaining(newRemaining);

      if (newRemaining <= 0) {
        setRunning(false);
        triggerCompletion();
        startTimestampRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, selectedDuration]);

  const triggerCompletion = () => {
    playChime();
    const now = new Date();
    const start =
      sessionStartRef.current ??
      new Date(now.getTime() - selectedDuration * 1000);
    onSessionComplete({
      id: `${now.getTime()}`,
      duration: selectedDuration,
      startedAt: start.toISOString(),
      endedAt: now.toISOString()
    });
    sessionStartRef.current = null;
  };

  const playChime = () => {
    const context = audioCtxRef.current ?? new AudioContext();
    audioCtxRef.current = context;
    const createTone = (frequency: number, delay: number, duration: number) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, context.currentTime + delay);
      gain.gain.linearRampToValueAtTime(0.2, context.currentTime + delay + 0.01);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + delay + duration
      );
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(context.currentTime + delay);
      oscillator.stop(context.currentTime + delay + duration + 0.1);
    };

    createTone(660, 0, 1.6);
    createTone(880, 0.12, 1.2);
    createTone(523.25, 0.2, 1.4);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      audioCtxRef.current?.close();
    };
  }, []);

  const handleStart = () => {
    if (!running) {
      if (remaining === selectedDuration || sessionStartRef.current === null) {
        sessionStartRef.current = new Date();
      }
      startTimestampRef.current = null;
      setRunning(true);
    }
  };

  const handlePause = () => {
    setRunning(false);
  };

  const handleReset = () => {
    setRunning(false);
    setRemaining(selectedDuration);
    startTimestampRef.current = null;
    sessionStartRef.current = null;
  };

  const handleDurationChange = (value: number) => {
    setRunning(false);
    setSelectedDuration(value);
    setRemaining(value);
    startTimestampRef.current = null;
    sessionStartRef.current = null;
  };

  return (
    <section className="timer-card">
      <header className="timer-header">
        <h1>Incense Session</h1>
        <p className="timer-subtitle">
          Align your focus with the slow burn of incense and let the session
          conclude with a gentle bell.
        </p>
      </header>

      <div className="timer-body">
        <div className="incense-column">
          <div className="incense-stick">
            <div
              className="incense ember"
              style={{ height: `${Math.min(progress * 100, 100)}%` }}
            />
            <div
              className="incense smoke"
              style={{ opacity: running ? 0.7 : 0 }}
            />
          </div>
          <span className="time-label">{formatTime(remaining)}</span>
        </div>

        <div className="timer-controls">
          <div className="duration-selector">
            {DURATIONS.map((duration) => (
              <button
                key={duration.value}
                className={
                  duration.value === selectedDuration
                    ? "duration-button active"
                    : "duration-button"
                }
                onClick={() => handleDurationChange(duration.value)}
                type="button"
              >
                {duration.label}
              </button>
            ))}
          </div>

          <div className="action-row">
            {!running ? (
              <button className="primary" type="button" onClick={handleStart}>
                Light Incense
              </button>
            ) : (
              <button className="primary" type="button" onClick={handlePause}>
                Pause Flame
              </button>
            )}
            <button className="ghost" type="button" onClick={handleReset}>
              Replace Stick
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Timer;
