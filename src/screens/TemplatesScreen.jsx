// src/screens/TemplatesScreen.jsx
import { useState } from "react";
import { Icon } from "../icons";
import { SearchBar, TemplateCard, EmptyState } from "../components";

export default function TemplatesScreen({
  templates,
  startFromTemplate,
  deleteTemplate,
  duplicateTemplate,
  renameTemplate,
  goHome,
  goToWorkout,
}) {
  const [templateQuery, setTemplateQuery] = useState("");
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [draftTemplateName, setDraftTemplateName] = useState("");
  const [expandedTpl, setExpandedTpl] = useState(null);

  const tq = templateQuery.trim().toLowerCase();
  const filteredTemplates = tq
    ? templates.filter(
        (t) =>
          t.name.toLowerCase().includes(tq) ||
          t.exercises.some((e) => e.name.toLowerCase().includes(tq))
      )
    : templates;

  const saveTemplateName = (id) => {
    renameTemplate(id, draftTemplateName);
    setEditingTemplateId(null);
  };

  const handleDelete = (id) => {
    if (expandedTpl === id) setExpandedTpl(null);
    deleteTemplate(id);
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="btn btn-ghost btn-icon" onClick={goHome} aria-label="Back to home">
            <Icon name="back" />
          </button>
          <div className="brand">
            <span
              className="brand-mark"
              style={{ background: "linear-gradient(135deg,var(--blue),var(--violet))", color: "#04101f" }}
            >
              <Icon name="layers" size={18} />
            </span>
            <span className="brand-name">Templates</span>
          </div>
          <div className="spacer" />
          <span className="chip chip-blue">{templates.length} saved</span>
          <button className="btn btn-primary btn-sm" onClick={goToWorkout}>
            <Icon name="play" size={15} /> New Workout
          </button>
        </div>
      </header>

      <div className="container">
        <div className="hero" style={{ paddingTop: 12 }}>
          <h1 style={{ fontSize: "clamp(26px,4vw,36px)" }}>
            Saved <span className="grad-text">Workouts</span>
          </h1>
          <p className="muted">
            Reusable splits. Start one and every exercise and set loads instantly, with the old
            numbers ghosted in.
          </p>
        </div>

        <div className="toolbar">
          <SearchBar
            value={templateQuery}
            onChange={setTemplateQuery}
            placeholder="Search templates or exercises"
            style={{ flex: 1, minWidth: 200 }}
          />
        </div>

        {filteredTemplates.length === 0 && (
          <EmptyState
            icon="layers"
            action={
              !templates.length && (
                <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={goToWorkout}>
                  <Icon name="play" /> Build a Workout
                </button>
              )
            }
          >
            {templates.length
              ? "No templates match your search."
              : "No templates yet. Build a workout, name it, and hit “Save Template.”"}
          </EmptyState>
        )}

        <div className="grid">
          {filteredTemplates.map((t, idx) => {
            const editing = editingTemplateId === t.id;
            const open = expandedTpl === t.id;
            return (
              <TemplateCard
                key={t.id}
                template={t}
                index={idx}
                expanded={open}
                onToggleExpand={() => setExpandedTpl(open ? null : t.id)}
                editing={editing}
                draftName={draftTemplateName}
                onDraftNameChange={setDraftTemplateName}
                onStartEdit={() => {
                  setEditingTemplateId(t.id);
                  setDraftTemplateName(t.name);
                }}
                onCancelEdit={() => setEditingTemplateId(null)}
                onSaveName={() => saveTemplateName(t.id)}
                onStart={() => startFromTemplate(t)}
                onDuplicate={() => duplicateTemplate(t.id)}
                onDelete={() => handleDelete(t.id)}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}