// src/screens/WorkoutScreen.jsx
import { useState } from "react";
import { Icon } from "../icons";
import { ExerciseCard, ExerciseHistoryModal, WorkoutNotesModal } from "../components";

export default function WorkoutScreen({
  workoutName,
  setWorkoutName,
  workoutNotes,
  setWorkoutNotes,
  exercises,
  knownNames,
  knownWorkoutNames,
  templates,
  notesPlaceholder,
  editingId,
  draftName,
  setDraftName,
  finishAndSaveWorkout,
  saveAsTemplate,
  loadTemplate,
  addExercise,
  startEditing,
  saveName,
  cancelEditing,
  deleteExercise,
  moveExercise,
  moveExerciseTo,
  addSet,
  getExerciseHistory,
  getWorkoutNotesHistory,
  toggleSetDone,
  updateSet,
  deleteSet,
  goHome,
}) {
  const [notesHistoryOpen, setNotesHistoryOpen] = useState(false);
  const [historyFor, setHistoryFor] = useState(null); // { name, entries } | null

  const [newExerciseName, setNewExerciseName] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showWorkoutNameSuggestions, setShowWorkoutNameSuggestions] = useState(false);
  const [templateSaved, setTemplateSaved] = useState(false);

  const query = newExerciseName.trim().toLowerCase();
  const suggestions =
    showSuggestions && query ? knownNames.filter((n) => n.toLowerCase().startsWith(query)) : [];

  const workoutNameQuery = workoutName.trim().toLowerCase();
  const workoutNameSuggestions =
    showWorkoutNameSuggestions && workoutNameQuery
      ? knownWorkoutNames.filter((n) => n.toLowerCase().startsWith(workoutNameQuery))
      : [];

  const workoutNotesPlaceholder =
    notesPlaceholder || "Session notes — e.g. feeling strong today, sleep was great…";

  const onSaveTemplate = () => {
    saveAsTemplate(() => {
      setTemplateSaved(true);
      setTimeout(() => setTemplateSaved(false), 2000);
    });
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="btn btn-ghost btn-icon" onClick={goHome} aria-label="Back to home">
            <Icon name="back" />
          </button>
          <div className="brand">
            <span className="brand-mark">
              <Icon name="dumbbell" size={18} />
            </span>
            <span className="brand-name">{workoutName.trim() || "New Workout"}</span>
          </div>
          <div className="spacer" />
          <button
            className="btn btn-ghost btn-sm"
            onClick={onSaveTemplate}
            disabled={!workoutName.trim() || exercises.length === 0}
          >
            <Icon name="save" size={15} /> {templateSaved ? "Saved ✓" : "Save Template"}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => finishAndSaveWorkout(goHome)}>
            <Icon name="flag" size={15} /> Finish
          </button>
        </div>
      </header>

      <div className="container">
        {/* Workout name */}
        <div style={{ marginBottom: 16 }}>
          <div className="label">Workout name</div>
          <div className="row" style={{ gap: 8, alignItems: "flex-start" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <input
                className="input"
                style={{ fontSize: 18, fontWeight: 800 }}
                value={workoutName}
                onChange={(e) => {
                  setWorkoutName(e.target.value);
                  setShowWorkoutNameSuggestions(true);
                }}
                onFocus={() => setShowWorkoutNameSuggestions(true)}
                onBlur={() => setTimeout(() => setShowWorkoutNameSuggestions(false), 150)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    loadTemplate(workoutName);
                    setShowWorkoutNameSuggestions(false);
                  }
                  if (e.key === "Escape") setShowWorkoutNameSuggestions(false);
                }}
                placeholder="e.g. Push Day — pick a saved name to load its template"
              />
              {workoutNameSuggestions.length > 0 && (
                <div className="dropdown">
                  {workoutNameSuggestions.map((name) => (
                    <div
                      className="dropitem"
                      key={name}
                      onMouseDown={() => {
                        setWorkoutName(name);
                        setShowWorkoutNameSuggestions(false);
                        loadTemplate(name);
                      }}
                    >
                      <span>{name}</span>
                      {templates.some(
                        (t) => t.name.toLowerCase() === name.toLowerCase()
                      ) && <span className="chip chip-blue">template</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              className="btn btn-ghost"
              type="button"
              disabled={!workoutName.trim()}
              title="See past notes for this workout name"
              onClick={() => setNotesHistoryOpen(true)}
            >
              <Icon name="search" size={15} /> Past notes
            </button>
          </div>
        </div>

        {/* Session notes */}
        <div style={{ marginBottom: 18 }}>
          <div className="label">Session notes</div>
          <textarea
            className="textarea"
            value={workoutNotes}
            placeholder={workoutNotesPlaceholder}
            onChange={(e) => setWorkoutNotes(e.target.value)}
            rows={3}
          />
        </div>

        {/* Add exercise */}
        <div className="row" style={{ gap: 8, alignItems: "flex-start", marginBottom: 18 }}>
          <div style={{ position: "relative", flex: 1 }}>
            <input
              className="input"
              value={newExerciseName}
              placeholder="Add an exercise — previous numbers ghost in"
              onChange={(e) => {
                setNewExerciseName(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addExercise(newExerciseName);
                  setNewExerciseName("");
                  setShowSuggestions(false);
                }
                if (e.key === "Escape") setShowSuggestions(false);
              }}
            />
            {suggestions.length > 0 && (
              <div className="dropdown">
                {suggestions.map((name) => (
                  <div
                    className="dropitem"
                    key={name}
                    onMouseDown={() => {
                      setNewExerciseName(name);
                      setShowSuggestions(false);
                    }}
                  >
                    <span>{name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              addExercise(newExerciseName);
              setNewExerciseName("");
              setShowSuggestions(false);
            }}
          >
            <Icon name="plus" /> Add
          </button>
        </div>

        {exercises.length === 0 && (
          <div className="hint">
            <Icon name="dumbbell" size={30} />
            <p style={{ margin: "8px 0 0" }}>
              Add your first exercise above. Type a name you've logged before and its last weight,
              reps and notes appear as ghosts.
            </p>
          </div>
        )}

        {exercises.map((ex, idx) => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            index={idx}
            editing={editingId === ex.id}
            draftName={draftName}
            onDraftNameChange={setDraftName}
            onStartEdit={() => startEditing(ex)}
            onSaveName={saveName}
            onCancelEdit={cancelEditing}
            onDeleteExercise={() => deleteExercise(ex.id)}
            onMoveUp={() => moveExercise(ex.id, -1)}
            onMoveDown={() => moveExercise(ex.id, 1)}
            onMoveTo={(pos) => moveExerciseTo(ex.id, pos)}
            onShowHistory={() =>
              setHistoryFor({ name: ex.name, entries: getExerciseHistory(ex.name) })
            }
            onAddSet={() => addSet(ex.id)}
            onUpdateSet={(setId, field, value) => updateSet(ex.id, setId, field, value)}
            onToggleSetDone={(setId) => toggleSetDone(ex.id, setId)}
            onDeleteSet={(setId) => deleteSet(ex.id, setId)}
          />
        ))}
      </div>

      {historyFor && (
        <ExerciseHistoryModal
          exerciseName={historyFor.name}
          entries={historyFor.entries}
          onClose={() => setHistoryFor(null)}
        />
      )}

      {notesHistoryOpen && (
        <WorkoutNotesModal
          workoutName={workoutName.trim()}
          entries={getWorkoutNotesHistory(workoutName)}
          onClose={() => setNotesHistoryOpen(false)}
        />
      )}
    </>
  );
}