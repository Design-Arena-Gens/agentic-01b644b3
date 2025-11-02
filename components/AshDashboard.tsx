import { TimerSession } from "./Timer";

type AshDashboardProps = {
  sessions: TimerSession[];
};

const formatDuration = (seconds: number) => {
  const mins = Math.round(seconds / 60);
  return `${mins} min`;
};

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
};

const AshDashboard = ({ sessions }: AshDashboardProps) => {
  return (
    <section className="ash-card">
      <header className="section-head">
        <h2>Ash Ledger</h2>
        <p className="section-subtext">
          Each completed session settles like incense ash. Track your past
          focus rituals here.
        </p>
      </header>
      <div className="ash-grid">
        {sessions.length === 0 ? (
          <div className="ash-empty">
            <span>No ash yet. Complete a session to begin the archive.</span>
          </div>
        ) : (
          sessions.map((session) => (
            <article key={session.id} className="ash-mound">
              <div className="ash-shape">
                <span className="ash-layer base" />
                <span className="ash-layer mid" />
                <span className="ash-layer tip" />
              </div>
              <div className="ash-caption">
                <span className="duration">{formatDuration(session.duration)}</span>
                <span className="timestamp">{formatDate(session.endedAt)}</span>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
};

export default AshDashboard;
