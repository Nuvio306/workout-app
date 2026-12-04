// src/components.jsx
import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { uid } from "./lib";

function toDatetimeLocalValue(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/* ---------------------------------- Toast --------------------------------- */
export function Toast({ toast, onUndo, onDismiss }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <Icon name={toast.undo ? "trash" : "check"} size={16} />
      <span>{toast.message}</span>
      {toast.undo && (
        <button className="undo" onClick={onUndo}>
          Undo
        </button>
      )}
      <button className="toast-x" aria-label="Dismiss" onClick={onDismiss}>
        <Icon name="x" size={14} />
      </button>
    </div>
  );
}

/* -------------------------------- EmptyState ------------------------------ */
export function EmptyState({ icon = "dumbbell", children, action }) {
  return (
    <div className="empty">
      <Icon name={icon} size={40} />
      <p>{children}</p>
      {action}
    </div>
  );
}

/* --------------------------------- SearchBar ------------------------------ */
export function SearchBar({ value, onChange, placeholder, style }) {
  return (
    <div className="searchbar" style={style}>
      <Icon name="search" size={16} />
      <input
        className="input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/* ----------------------------------- Stats -------------------------------- */
export function Stats({ workouts, templates, sets }) {
  return (
    <div className="stats">
      <div className="stat">
        <b className="grad-text">{workouts}</b>
        <span>Workouts</span>
      </div>
      <div className="stat">
        <b className="grad-text">{templates}</b>
        <span>Templates</span>
      </div>
      <div className="stat">
        <b className="grad-text">{sets}</b>
        <span>Sets logged</span>
      </div>
    </div>
  );
}

/* ------------------------------- HistoryCard ------------------------------ */
export function HistoryCard({ workout, index, onDelete, onEdit }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="card" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="row between">
        <div>
          <div style={{ fontWeight: 800, fontSize: 17 }}>{workout.name}</div>
          <div className="faint small">{new Date(workout.date).toLocaleString()}</div>
        </div>

        {confirming ? (
          <div className="row" style={{ gap: 6 }}>
            <span className="small" style={{ color: "var(--red)", fontWeight: 700 }}>
              Delete?
            </span>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => {
                setConfirming(false);
                onDelete(workout.id);
              }}
            >
              <Icon name="check" size={15} /> Yes
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirming(false)}
            >
              <Icon name="x" size={15} /> Cancel
            </button>
          </div>
        ) : (
          <div className="row" style={{ gap: 6 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => onEdit && onEdit(workout)}
            >
              <Icon name="pencil" size={15} /> Edit
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => setConfirming(true)}
            >
              <Icon name="trash" size={15} /> Delete
            </button>
          </div>
        )}
      </div>

      {workout.notes && (
        <div
          className="small"
          style={{ margin: "8px 0", color: "var(--amber2)", fontStyle: "italic" }}
        >
          “{workout.notes}”
        </div>
      )}
      {workout.exercises.map((ex) => (
        <div key={ex.id} className="small" style={{ marginTop: 6 }}>
          <b>{ex.name}</b>{" "}
          <span className="muted">
            {ex.sets
              .map((s) => {
                const base = s.weight ? `${s.weight}lb×${s.reps}` : `${s.reps} reps`;
                return s.notes ? `${base} (${s.notes})` : base;
              })
              .join(", ")}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------- TemplateCard ----------------------------- */
export function TemplateCard({
  template,
  index,
  expanded,
  onToggleExpand,
  editing,
  draftName,
  onDraftNameChange,
  onStartEdit,
  onCancelEdit,
  onSaveName,
  onStart,
  onDuplicate,
  onDelete,
}) {
  const setCount = template.exercises.reduce((a, e) => a + e.sets.length, 0);
  const open = expanded;

  return (
    <div className="card" style={{ animationDelay: `${index * 60}ms` }}>
      {editing ? (
        <div className="row" style={{ gap: 8 }}>
          <input
            className="input"
            autoFocus
            value={draftName}
            onChange={(e) => onDraftNameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSaveName();
              if (e.key === "Escape") onCancelEdit();
            }}
          />
          <button className="btn btn-primary btn-sm" onClick={onSaveName}>
            Save
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onCancelEdit}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="row between">
          <div className="tpl-name">{template.name}</div>
          <button
            className="btn btn-ghost btn-icon btn-sm"
            aria-label="Toggle preview"
            onClick={onToggleExpand}
          >
            <Icon name="chevron" size={16} className={open ? "chev-open" : ""} />
          </button>
        </div>
      )}

      <div className="row wrap" style={{ gap: 6, margin: "10px 0" }}>
        <span className="chip chip-blue">{template.exercises.length} exercises</span>
        <span className="chip chip-amber">{setCount} sets</span>
      </div>

      <div>
        {template.exercises.map((ex, i) => (
          <div className="tpl-ex" key={i}>
            <div className="row between">
              <span>{ex.name}</span>
              <span className="faint">{ex.sets.length} sets</span>
            </div>
            {open && (
              <div className="faint" style={{ fontSize: 12, marginTop: 3 }}>
                {ex.sets.map((s) => `${s.weight || "–"}lb×${s.reps || "–"}`).join("  ·  ")}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="row wrap" style={{ gap: 8, marginTop: 14 }}>
        <button className="btn btn-primary btn-sm" onClick={onStart}>
          <Icon name="play" size={15} /> Start
        </button>
        <button className="btn btn-ghost btn-sm" onClick={onStartEdit}>
          <Icon name="pencil" size={15} /> Rename
        </button>
        <button className="btn btn-ghost btn-sm" onClick={onDuplicate}>
          <Icon name="copy" size={15} /> Duplicate
        </button>
        <button className="btn btn-danger btn-sm" onClick={onDelete}>
          <Icon name="trash" size={15} /> Delete
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------- SetRow -------------------------------- */
export function SetRow({ set, index, onUpdate, onToggleDone, onDelete }) {
  return (
    <div className={"setrow" + (set.done ? " setrow-done" : "")}>
      <div className="setline">
        <span className="chip chip-amber" style={{ minWidth: 54, justifyContent: "center" }}>
          Set {index + 1}
        </span>
        <input
          className="input num"
          type="number"
          min="0"
          step="0.5"
          value={set.weight}
          placeholder={set.prevWeight}
          disabled={set.done}
          aria-label="Weight"
          onChange={(e) => onUpdate("weight", e.target.value)}
        />
        <span className="faint small">lb</span>
        <span className="faint">×</span>
        <input
          className="input num"
          type="number"
          min="0"
          value={set.reps}
          placeholder={set.prevReps}
          disabled={set.done}
          aria-label="Reps"
          onChange={(e) => onUpdate("reps", e.target.value)}
        />
        <span className="faint small">reps</span>
        <div className="spacer" />
        <button
          className={"btn btn-sm " + (set.done ? "btn-ghost" : "btn-primary")}
          onClick={onToggleDone}
        >
          {set.done ? (
            <>
              <Icon name="unlock" size={14} /> Unlock
            </>
          ) : (
            <>
              <Icon name="check" size={14} /> Done
            </>
          )}
        </button>
        <button className="btn btn-danger btn-icon btn-sm" aria-label="Delete set" onClick={onDelete}>
          <Icon name="x" size={14} />
        </button>
      </div>
      <input
        className="input note-input"
        type="text"
        value={set.notes || ""}
        placeholder={set.prevNotes || "Notes"}
        disabled={set.done}
        aria-label="Set notes"
        onChange={(e) => onUpdate("notes", e.target.value)}
      />
    </div>
  );
}

export function WorkoutNotesModal({ workoutName, entries, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Past notes for ${workoutName}`}
    >
      <div className="modal" style={{ maxWidth: 600 }}>
        <div className="row between" style={{ marginBottom: 12 }}>
          <div>
            <div className="label" style={{ marginBottom: 2 }}>
              Past notes
            </div>
            <div className="h2">{workoutName || "Workout"}</div>
          </div>
          <button
            className="btn btn-ghost btn-icon"
            aria-label="Close"
            onClick={onClose}
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="empty" style={{ padding: "32px 12px" }}>
            <Icon name="search" size={32} />
            <p>
              No past sessions with this workout name yet. Finish a workout with
              this name and its notes will appear here.
            </p>
          </div>
        ) : (
          <div style={{ maxHeight: "62vh", overflowY: "auto" }}>
            {entries.map((entry) => (
              <div key={entry.sessionId} className="history-entry">
                <div className="row between" style={{ marginBottom: 6 }}>
                  <div style={{ fontWeight: 800 }}>
                    {entry.workoutName || "Workout"}
                  </div>
                  <span className="faint small">
                    {new Date(entry.date).toLocaleString()}
                  </span>
                </div>

                {entry.notes ? (
                  <div
                    className="small"
                    style={{
                      color: "var(--amber2)",
                      fontStyle: "italic",
                      marginBottom: 6,
                    }}
                  >
                    “{entry.notes}”
                  </div>
                ) : (
                  <div className="faint small" style={{ marginBottom: 6 }}>
                    (no session notes)
                  </div>
                )}

                {entry.exercises.map((ex, i) => (
                  <div key={i} className="small muted" style={{ marginTop: 2 }}>
                    <b style={{ color: "var(--text)" }}>{ex.name}</b>{" "}
                    {ex.sets
                      .map((s) => {
                        const base = s.weight
                          ? `${s.weight}lb×${s.reps}`
                          : `${s.reps} reps`;
                        return s.notes ? `${base} (${s.notes})` : base;
                      })
                      .join(", ")}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ExerciseHistoryModal({ exerciseName, entries, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Past ${exerciseName} sessions`}
    >
      <div className="modal">
        <div className="row between" style={{ marginBottom: 12 }}>
          <div>
            <div className="label" style={{ marginBottom: 2 }}>Past sessions</div>
            <div className="h2">{exerciseName}</div>
          </div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}>
            <Icon name="x" size={16} />
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="empty" style={{ padding: "32px 12px" }}>
            <Icon name="dumbbell" size={32} />
            <p>No past sessions for this exercise yet.</p>
          </div>
        ) : (
          <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
            {entries.map((entry) => (
              <div key={entry.sessionId} className="history-entry">
                <div className="row between" style={{ marginBottom: 6 }}>
                  <div style={{ fontWeight: 800 }}>{entry.workoutName || "Workout"}</div>
                  <div className="row" style={{ gap: 6 }}>
                    <span className="chip chip-blue">
                      #{entry.position} of {entry.totalExercises}
                    </span>
                    <span className="faint small">{new Date(entry.date).toLocaleString()}</span>
                  </div>
                </div>
                {entry.sets.map((s, i) => (
                  <div key={i} className="small muted" style={{ marginTop: 2 }}>
                    <span className="chip chip-amber" style={{ minWidth: 44, justifyContent: "center", marginRight: 8 }}>
                      Set {i + 1}
                    </span>
                    {s.weight ? `${s.weight} lb × ${s.reps}` : `${s.reps} reps`}
                    {s.notes ? `  —  ${s.notes}` : ""}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PositionInput({ position, onCommit }) {
  const [draft, setDraft] = useState(String(position));

  useEffect(() => {
    setDraft(String(position));
  }, [position]);

  const commit = () => {
    const n = parseInt(draft, 10);
    if (!Number.isFinite(n) || n < 1 || n === position) {
      setDraft(String(position));
      return;
    }
    onCommit(n);
  };

  return (
    <input
      className="input pos-input"
      type="number"
      min="1"
      value={draft}
      aria-label={`Position ${position}. Type a new number and press Enter to move.`}
      title="Type a position number, press Enter to move"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
        if (e.key === "Escape") {
          setDraft(String(position));
          e.currentTarget.blur();
        }
      }}
    />
  );
}

/* -------------------------------- ExerciseCard ---------------------------- */
export function ExerciseCard({
  exercise,
  index,
  editing,
  draftName,
  onDraftNameChange,
  onStartEdit,
  onSaveName,
  onCancelEdit,
  onDeleteExercise,
  onMoveUp,
  onMoveDown,
  onMoveTo,
  onShowHistory,
  onAddSet,
  onUpdateSet,
  onToggleSetDone,
  onDeleteSet,
}) {
  return (
    <div className="card" style={{ animationDelay: `${index * 50}ms` }}>
      {/* Line 1: position + exercise name */}
      <div className="row" style={{ gap: 8, minWidth: 0, marginBottom: 8 }}>
        <PositionInput position={index + 1} onCommit={(pos) => onMoveTo(pos)} />
        {editing ? (
          <input
            className="input"
            autoFocus
            value={draftName}
            onChange={(e) => onDraftNameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSaveName();
              if (e.key === "Escape") onCancelEdit();
            }}
            style={{ flex: 1 }}
          />
        ) : (
          <span className="exname" style={{ flex: 1, minWidth: 0 }}>
            {exercise.name}
          </span>
        )}
      </div>

      {/* Line 2: action buttons (or Save/Cancel when editing) */}
      <div className="row wrap" style={{ gap: 6, marginBottom: 10 }}>
        {editing ? (
          <>
            <button className="btn btn-primary btn-sm" onClick={onSaveName}>
              Save
            </button>
            <button className="btn btn-ghost btn-sm" onClick={onCancelEdit}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn-ghost btn-icon btn-sm"
              aria-label="Move up"
              title="Move up"
              onClick={onMoveUp}
            >
              <Icon name="up" size={14} />
            </button>
            <button
              className="btn btn-ghost btn-icon btn-sm"
              aria-label="Move down"
              title="Move down"
              onClick={onMoveDown}
            >
              <Icon name="down" size={14} />
            </button>
            <button
              className="btn btn-ghost btn-sm"
              aria-label="See past sessions for this exercise"
              title="Past workouts"
              onClick={onShowHistory}
            >
              <Icon name="search" size={14} /> Past workout
            </button>
            <button
              className="btn btn-ghost btn-sm"
              aria-label="Rename exercise"
              onClick={onStartEdit}
            >
              <Icon name="pencil" size={14} /> Rename
            </button>
            <button
              className="btn btn-danger btn-sm"
              aria-label="Delete exercise"
              onClick={onDeleteExercise}
            >
              <Icon name="trash" size={14} /> Delete
            </button>
          </>
        )}
      </div>

      {/* Sets below, unchanged */}
      {exercise.sets.map((set, i) => (
        <SetRow
          key={set.id}
          set={set}
          index={i}
          onUpdate={(field, value) => onUpdateSet(set.id, field, value)}
          onToggleDone={() => onToggleSetDone(set.id)}
          onDelete={() => onDeleteSet(set.id)}
        />
      ))}

      <button
        className="btn btn-ghost btn-sm"
        style={{ marginTop: 8 }}
        onClick={onAddSet}
      >
        <Icon name="plus" size={15} /> Add Set
      </button>
    </div>
  );
}

export function EditSessionModal({ session, onSave, onClose }) {
  const [name, setName] = useState(session.name || "");
  const [dateStr, setDateStr] = useState(toDatetimeLocalValue(session.date));
  const [dateValue, setDateValue] = useState(() => toDatetimeLocalValue(session.date));
  const [notes, setNotes] = useState(session.notes || "");
  const [exercises, setExercises] = useState(() =>
    session.exercises.map((ex) => ({
      ...ex,
      sets: ex.sets.map((s) => ({ ...s })),
    }))
  );

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  /* ------------------------------ mutations ------------------------------ */
  const updateSet = (exId, setId, field, value) =>
    setExercises((list) =>
      list.map((ex) =>
        ex.id === exId
          ? { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)) }
          : ex
      )
    );

  const deleteSet = (exId, setId) =>
    setExercises((list) =>
      list.map((ex) =>
        ex.id === exId ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) } : ex
      )
    );

  const addSet = (exId) =>
    setExercises((list) =>
      list.map((ex) =>
        ex.id === exId
          ? {
              ...ex,
              sets: [
                ...ex.sets,
                { id: uid(), weight: "", reps: "", notes: "", done: true },
              ],
            }
          : ex
      )
    );

  const updateExerciseName = (exId, value) =>
    setExercises((list) =>
      list.map((ex) => (ex.id === exId ? { ...ex, name: value } : ex))
    );

  const deleteExercise = (exId) =>
    setExercises((list) => list.filter((ex) => ex.id !== exId));

  /* -------------------------------- save -------------------------------- */
    const handleSave = () => {
    const parsedDate = dateStr ? new Date(dateStr) : new Date(session.date);
    const finalDate = Number.isNaN(parsedDate.getTime())
        ? session.date
        : parsedDate.toISOString();

    onSave({
        name: name.trim() || "Workout",
        date: finalDate,
        notes,
        exercises: exercises.map((ex) => ({
        ...ex,
        sets: ex.sets.map((s) => ({ ...s, done: true })),
        })),
    });
    onClose();
    };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Edit past workout"
    >
      <div className="modal" style={{ maxWidth: 640 }}>
        <div className="row between" style={{ marginBottom: 14 }}>
          <div>
            <div className="label" style={{ marginBottom: 2 }}>Edit session</div>
            <div className="h2">{new Date(session.date).toLocaleString()}</div>
          </div>
          <button className="btn btn-ghost btn-icon" aria-label="Close" onClick={onClose}>
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="row wrap" style={{ gap: 12, marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 180 }}>
            <label className="label" htmlFor="field-name">
            Name
            </label>
            <input
            id="field-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            />
        </div>
        <div style={{ minWidth: 200 }}>
            <label className="label" htmlFor="field-datetime">
            Date &amp; time
            </label>
            <input
            id="field-datetime"
            className="input"
            type="datetime-local"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            />
        </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div className="label">Notes</div>
          <textarea
            className="textarea"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div style={{ maxHeight: "50vh", overflowY: "auto", paddingRight: 4 }}>
          {exercises.map((ex) => (
            <div key={ex.id} className="card" style={{ marginBottom: 10 }}>
              <div className="row" style={{ gap: 8, marginBottom: 8 }}>
                <input
                  className="input"
                  style={{ fontWeight: 800 }}
                  value={ex.name}
                  onChange={(e) => updateExerciseName(ex.id, e.target.value)}
                />
                <button
                  className="btn btn-danger btn-icon btn-sm"
                  aria-label="Delete exercise"
                  onClick={() => deleteExercise(ex.id)}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>

              {ex.sets.map((s, i) => (
                <div className="setline" key={s.id} style={{ marginBottom: 6 }}>
                  <span className="chip chip-amber" style={{ minWidth: 54, justifyContent: "center" }}>
                    Set {i + 1}
                  </span>
                  <input
                    className="input num"
                    type="number"
                    min="0"
                    step="0.5"
                    value={s.weight}
                    placeholder="weight"
                    onChange={(e) => updateSet(ex.id, s.id, "weight", e.target.value)}
                  />
                  <span className="faint small">lb</span>
                  <span className="faint">×</span>
                  <input
                    className="input num"
                    type="number"
                    min="0"
                    value={s.reps}
                    placeholder="reps"
                    onChange={(e) => updateSet(ex.id, s.id, "reps", e.target.value)}
                  />
                  <span className="faint small">reps</span>
                  <div className="spacer" />
                  <input
                    className="input"
                    style={{ flex: 1, minWidth: 120 }}
                    value={s.notes || ""}
                    placeholder="notes"
                    onChange={(e) => updateSet(ex.id, s.id, "notes", e.target.value)}
                  />
                  <button
                    className="btn btn-danger btn-icon btn-sm"
                    aria-label="Delete set"
                    onClick={() => deleteSet(ex.id, s.id)}
                  >
                    <Icon name="x" size={14} />
                  </button>
                </div>
              ))}

              <button className="btn btn-ghost btn-sm" onClick={() => addSet(ex.id)}>
                <Icon name="plus" size={15} /> Add Set
              </button>
            </div>
          ))}
        </div>

        <div className="row" style={{ gap: 8, justifyContent: "flex-end", marginTop: 14 }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>
            <Icon name="check" size={15} /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}