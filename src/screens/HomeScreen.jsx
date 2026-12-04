// src/screens/HomeScreen.jsx
import { useState } from "react";
import { Icon } from "../icons";
import { SearchBar, Stats, HistoryCard, EmptyState, EditSessionModal } from "../components";

export default function HomeScreen({
  history,
  templates,
  totalSets,
  exercises,
  deleteSession,
  updateSession,
  goToTemplates,
  goToWorkout,
}) {
  const [editingSession, setEditingSession] = useState(null);
  const [historyQuery, setHistoryQuery] = useState("");
  const [historySort, setHistorySort] = useState("newest");

  const hq = historyQuery.trim().toLowerCase();
  let filteredHistory = [...history];
  if (hq)
    filteredHistory = filteredHistory.filter(
      (w) =>
        (w.name || "").toLowerCase().includes(hq) ||
        (w.notes || "").toLowerCase().includes(hq) ||
        w.exercises.some((e) => e.name.toLowerCase().includes(hq))
    );
  filteredHistory.sort((a, b) =>
    historySort === "oldest"
      ? new Date(a.date) - new Date(b.date)
      : historySort === "name"
      ? (a.name || "").localeCompare(b.name || "")
      : new Date(b.date) - new Date(a.date)
  );

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">
              <Icon name="dumbbell" size={20} />
            </span>
            <span className="brand-name">IRONLOG</span>
          </div>
          <div className="spacer" />
          <button className="btn btn-ghost btn-sm" onClick={goToTemplates}>
            <Icon name="layers" size={15} /> Templates
          </button>
          <button className="btn btn-primary btn-sm" onClick={goToWorkout}>
            <Icon name="play" size={15} /> {exercises.length ? "Resume" : "Start"}
          </button>
        </div>
      </header>

      <div className="container">
        <div className="hero">
          <h1>
            Train. Log. <span className="grad-text">Progress.</span>
          </h1>
          <p className="muted">
            Your lifts, remembered. Last session's numbers ghost in as you type, and every split is
            one tap away.
          </p>
          <div className="row wrap" style={{ justifyContent: "center", marginTop: 20, gap: 12 }}>
            <button className="btn btn-primary" onClick={goToWorkout}>
              <Icon name="play" /> {exercises.length ? "Resume Workout" : "Start Workout"}
            </button>
            <button className="btn btn-blue" onClick={goToTemplates}>
              <Icon name="layers" /> View Templates
            </button>
          </div>
        </div>

        <Stats workouts={history.length} templates={templates.length} sets={totalSets} />

        <div className="row between wrap" style={{ margin: "8px 0 12px" }}>
          <h2 className="h2">History</h2>
          <div className="row wrap" style={{ gap: 8 }}>
            <SearchBar
              value={historyQuery}
              onChange={setHistoryQuery}
              placeholder="Search workouts"
              style={{ width: 200 }}
            />
            <select
              className="select"
              value={historySort}
              onChange={(e) => setHistorySort(e.target.value)}
              aria-label="Sort history"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 && (
          <EmptyState icon="dumbbell">
            {history.length
              ? "No workouts match your search."
              : "No workouts yet. Start one and it will show up here."}
          </EmptyState>
        )}

        {filteredHistory.map((w, idx) => (
          <HistoryCard
            key={w.id}
            workout={w}
            index={idx}
            onDelete={deleteSession}
            onEdit={(session) => setEditingSession(session)}
          />
        ))}
      </div>

      {editingSession && (
        <EditSessionModal
          session={editingSession}
          onSave={(patch) => updateSession(editingSession.id, patch)}
          onClose={() => setEditingSession(null)}
        />
      )}
    </>
  );
}