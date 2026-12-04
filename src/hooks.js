// src/hooks.js
import { useEffect, useState } from "react";
import { uid, readJSON, writeJSON } from "./lib";

/* ---------------------------- persistent state ---------------------------- */
// useState seeded from localStorage + auto-write on change.
export function usePersistentState(key, fallback) {
  const [value, setValue] = useState(() => readJSON(key, fallback));
  useEffect(() => {
    writeJSON(key, value);
  }, [key, value]);
  return [value, setValue];
}

/* ---------------------------------- toast --------------------------------- */
export function useToast() {
  const [toast, setToast] = useState(null);

  const showToast = (message, undo = null) =>
    setToast({ message, undo, key: Date.now() });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const dismiss = () => setToast(null);
  return { toast, showToast, dismiss };
}

/* ------------------------------ workout engine ---------------------------- */
// Owns the in-progress workout. history/templates are passed in so this hook
// can ghost previous numbers, load templates, and save the finished session.
export function useWorkoutLog({ history, setHistory, templates, setTemplates, showToast }) {
  const [workoutName, setWorkoutName] = usePersistentState("workout-name", "");
  const [workoutNotes, setWorkoutNotes] = usePersistentState("workout-log-notes", "");
  const [exercises, setExercises] = usePersistentState("workout-log", []);

  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState("");

  /* ------------------------------ known names ----------------------------- */
  const knownNames = (() => {
    const all = [
      ...history.flatMap((w) => w.exercises.map((e) => e.name)),
      ...exercises.map((e) => e.name),
    ];
    const seen = new Set();
    return all.filter((n) => {
      const k = n.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  })();

  /* -------------------------------- actions ------------------------------- */
  const finishAndSaveWorkout = (onDone) => {
    if (exercises.length > 0 || workoutNotes.trim()) {
      const session = {
        id: uid(),
        date: new Date().toISOString(),
        name: workoutName.trim() || "Workout",
        notes: workoutNotes,
        exercises,
      };
      setHistory([session, ...history]);
      showToast(`Saved "${session.name}"`);
    }
    setExercises([]);
    setWorkoutNotes("");
    setWorkoutName("");
    try {
      localStorage.removeItem("workout-log-notes");
      localStorage.removeItem("workout-name");
    } catch {}
    onDone?.();
  };

  const saveAsTemplate = (onSaved) => {
    const name = workoutName.trim();
    if (!name || exercises.length === 0) return;
    const template = {
      id: uid(),
      name,
      exercises: exercises.map((ex) => ({
        name: ex.name,
        sets: ex.sets.map((s) => ({ weight: s.weight, reps: s.reps, notes: s.notes })),
      })),
    };
    setTemplates([...templates.filter((t) => t.name.toLowerCase() !== name.toLowerCase()), template]);
    onSaved?.();
    showToast(`Template "${name}" saved`);
  };

  const loadTemplate = (name) => {
    const template = templates.find((t) => t.name.toLowerCase() === name.trim().toLowerCase());
    if (!template) return;
    if (exercises.length > 0 && !window.confirm("Replace current exercises with this saved workout?")) return;
    setExercises(
      template.exercises.map((ex) => ({
        id: uid(),
        name: ex.name,
        sets: ex.sets.map((s) => ({
          id: uid(),
          weight: "",
          reps: "",
          notes: "",
          prevWeight: s.weight,
          prevReps: s.reps,
          prevNotes: s.notes,
          done: false,
        })),
      }))
    );
  };

  const addExercise = (name) => {
    name = name.trim();
    if (!name) return;
    let previousSets = [];
    const lower = name.toLowerCase();
    for (let i = exercises.length - 1; i >= 0; i--) {
      if (exercises[i].name.toLowerCase() === lower) {
        previousSets = exercises[i].sets;
        break;
      }
    }
    if (previousSets.length === 0) {
      for (const w of history) {
        for (let i = w.exercises.length - 1; i >= 0; i--) {
          if (w.exercises[i].name.toLowerCase() === lower) {
            previousSets = w.exercises[i].sets;
            break;
          }
        }
        if (previousSets.length > 0) break;
      }
    }
    const newSets = previousSets.map((s) => ({
      id: uid(),
      weight: "",
      reps: "",
      notes: "",
      prevWeight: s.weight,
      prevReps: s.reps,
      prevNotes: s.notes,
      done: false,
    }));
    setExercises([...exercises, { id: uid(), name, sets: newSets }]);
  };

  const startEditing = (ex) => {
    setEditingId(ex.id);
    setDraftName(ex.name);
  };

  const saveName = () => {
    const name = draftName.trim();
    if (name) setExercises(exercises.map((ex) => (ex.id === editingId ? { ...ex, name } : ex)));
    setEditingId(null);
  };

  const cancelEditing = () => setEditingId(null);

  const deleteExercise = (id) => setExercises(exercises.filter((ex) => ex.id !== id));

  const moveExercise = (id, dir) =>
    setExercises((list) => {
      const i = list.findIndex((x) => x.id === id);
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      const arr = [...list];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return arr;
    });

  const moveExerciseTo = (id, targetPos) => {
    setExercises((list) => {
      const from = list.findIndex((x) => x.id === id);
      if (from === -1) return list;
      // clamp target to [0, length-1]
      let to = Math.max(0, Math.min(list.length - 1, (Number(targetPos) || 0) - 1));
      if (to === from) return list;
      const arr = [...list];
      const [m] = arr.splice(from, 1);
      arr.splice(to, 0, m);
      return arr;
    });
  };

  const addSet = (exerciseId) =>
    setExercises(
      exercises.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: [...ex.sets, { id: uid(), weight: "", reps: "", notes: "", done: false }] }
          : ex
      )
    );

  const toggleSetDone = (exerciseId, setId) =>
    setExercises(
      exercises.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, done: !s.done } : s)) }
          : ex
      )
    );

  const updateSet = (exerciseId, setId, field, value) =>
    setExercises(
      exercises.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)) }
          : ex
      )
    );

  const deleteSet = (exerciseId, setId) =>
    setExercises(
      exercises.map((ex) =>
        ex.id === exerciseId ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) } : ex
      )
    );

    // All past sessions with this workout name (case-insensitive), newest first.
// Includes their session notes + a compact exercise summary.
const getWorkoutNotesHistory = (name) => {
  const lower = (name || "").trim().toLowerCase();
  if (!lower) return [];
  return history
    .filter((w) => (w.name || "").trim().toLowerCase() === lower)
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((w) => ({
      sessionId: w.id,
      date: w.date,
      workoutName: w.name,
      notes: w.notes || "",
      exercises: w.exercises.map((ex) => ({
        name: ex.name,
        sets: ex.sets.map((s) => ({
          weight: s.weight,
          reps: s.reps,
          notes: s.notes || "",
        })),
      })),
    }));
};

  const getExerciseHistory = (name) => {
    const lower = name.trim().toLowerCase();
    if (!lower) return [];
    return history
      .filter((w) => w.exercises.some((e) => e.name.toLowerCase() === lower))
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((w) => {
        const idx = w.exercises.findIndex((e) => e.name.toLowerCase() === lower);
        const ex = w.exercises[idx];
        return {
          sessionId: w.id,
          date: w.date,
          workoutName: w.name,
          position: idx + 1,
          totalExercises: w.exercises.length,
          sets: ex.sets.map((s) => ({
            weight: s.weight,
            reps: s.reps,
            notes: s.notes || "",
          })),
        };
      });
  };

  // Update a saved session in place (history only).
  const updateSession = (id, patch) => {
    setHistory((h) =>
      h.map((w) => (w.id === id ? { ...w, ...patch } : w))
    );
  };

  return {
    // state
    workoutName, setWorkoutName,
    workoutNotes, setWorkoutNotes,
    exercises,
    knownNames,
    editingId, draftName, setDraftName,
    // actions
    finishAndSaveWorkout,
    saveAsTemplate,
    loadTemplate,
    addExercise,
    startEditing, saveName, cancelEditing,
    deleteExercise,
    moveExercise, moveExerciseTo,
    addSet, toggleSetDone, updateSet, deleteSet,
    getExerciseHistory,
    getWorkoutNotesHistory,
    updateSession,
  };
}