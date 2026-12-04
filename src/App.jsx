// src/App.jsx
import { useState } from "react";
import "./styles.css";
import { ensureSeed } from "./seed";
import { usePersistentState, useToast, useWorkoutLog } from "./hooks";
import { Toast } from "./components";
import HomeScreen from "./screens/HomeScreen";
import TemplatesScreen from "./screens/TemplatesScreen";
import WorkoutScreen from "./screens/WorkoutScreen";

// Seed once on module load (same guard as before: "ironlog-seeded-v1").
ensureSeed();

export default function App() {
  const [screen, setScreen] = useState("home"); // home | workout | templates

  const [history, setHistory] = usePersistentState("workout-history", []);
  const [templates, setTemplates] = usePersistentState("workout-templates", []);

  const { toast, showToast, dismiss } = useToast();
  const log = useWorkoutLog({ history, setHistory, templates, setTemplates, showToast });

  /* ------------------------------ derived data ----------------------------- */
  const totalSets = history.reduce(
    (a, w) => a + w.exercises.reduce((b, e) => b + e.sets.length, 0),
    0
  );

  const knownWorkoutNames = (() => {
    const all = [...templates.map((t) => t.name), ...history.map((w) => w.name)].filter(
      (n) => n && n !== "Workout"
    );
    return [...new Set(all)];
  })();

  const workoutNameQuery = log.workoutName.trim().toLowerCase();
  const matchedWorkout = workoutNameQuery
    ? history.find((w) => w.name && w.name.trim().toLowerCase() === workoutNameQuery)
    : null;
  const notesPlaceholder =
    matchedWorkout?.notes?.trim() ||
    "Session notes — e.g. feeling strong today, sleep was great…";

  /* ------------------------------ history utils ---------------------------- */
  const deleteSession = (id) => {
    const index = history.findIndex((w) => w.id === id);
    const item = history[index];
    if (!item) return;
    setHistory(history.filter((w) => w.id !== id));
    showToast(`Deleted "${item.name}"`, { kind: "session", item, index });
  };

  /* ------------------------------ template utils --------------------------- */
  const deleteTemplate = (id) => {
    const index = templates.findIndex((t) => t.id === id);
    const item = templates[index];
    if (!item) return;
    setTemplates(templates.filter((t) => t.id !== id));
    showToast(`Deleted template "${item.name}"`, { kind: "template", item, index });
  };

  const duplicateTemplate = (id) => {
    const t = templates.find((x) => x.id === id);
    if (!t) return;
    const names = new Set(templates.map((x) => x.name.toLowerCase()));
    let name = t.name + " (copy)";
    let i = 2;
    while (names.has(name.toLowerCase())) name = `${t.name} (copy ${i++})`;
    setTemplates([{ ...t, id: crypto.randomUUID?.() || String(Date.now()), name }, ...templates]);
    showToast(`Duplicated "${t.name}"`);
  };

  const renameTemplate = (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setTemplates(templates.map((t) => (t.id === id ? { ...t, name: trimmed } : t)));
  };

  const startFromTemplate = (t) => {
    log.setWorkoutName(t.name);
    log.loadTemplate(t.name);
    setScreen("workout");
  };

  /* ---------------------------------- undo --------------------------------- */
  const undoDelete = () => {
    if (!toast?.undo) return;
    const { kind, item, index } = toast.undo;
    if (kind === "session") {
      setHistory((h) => {
        const c = [...h];
        c.splice(Math.min(index, c.length), 0, item);
        return c;
      });
    } else {
      setTemplates((t) => {
        const c = [...t];
        c.splice(Math.min(index, c.length), 0, item);
        return c;
      });
    }
    dismiss();
  };

  /* -------------------------------- render --------------------------------- */
  let content;
  if (screen === "home") {
    content = (
      <HomeScreen
        history={history}
        templates={templates}
        totalSets={totalSets}
        exercises={log.exercises}
        deleteSession={deleteSession}
        updateSession={log.updateSession}
        goToTemplates={() => setScreen("templates")}
        goToWorkout={() => setScreen("workout")}
      />
    );
  } else if (screen === "templates") {
    content = (
      <TemplatesScreen
        templates={templates}
        startFromTemplate={startFromTemplate}
        deleteTemplate={deleteTemplate}
        duplicateTemplate={duplicateTemplate}
        renameTemplate={renameTemplate}
        goHome={() => setScreen("home")}
        goToWorkout={() => setScreen("workout")}
      />
    );
  } else {
    content = (
      <WorkoutScreen
        {...log}
        knownWorkoutNames={knownWorkoutNames}
        templates={templates}
        notesPlaceholder={notesPlaceholder}
        finishAndSaveWorkout={(onDone) => log.finishAndSaveWorkout(onDone)}
        goHome={() => setScreen("home")}
      />
    );
  }

  return (
    <div className="app">
      <div className="bg" aria-hidden="true" />
      <div className="bg-grain" aria-hidden="true" />
      {content}
      <Toast toast={toast} onUndo={undoDelete} onDismiss={dismiss} />
    </div>
  );
}