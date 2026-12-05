"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { priorityLabels, statusLabels, type Task } from "./shared";
import styles from "./TaskList.module.css";

interface TaskListProps {
  tasks: Task[];
  onTaskUpdated: (task: Task) => void;
  onTaskDeleted: (id: number) => void;
  // Only passed in Manual sort; rows are draggable when it is set.
  onReorder?: (draggedId: number, targetId: number) => void;
}

export default function TaskList({
  tasks,
  onTaskUpdated,
  onTaskDeleted,
  onReorder,
}: TaskListProps) {
  return (
    <ul className={styles.list}>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          onTaskUpdated={onTaskUpdated}
          onTaskDeleted={onTaskDeleted}
          onReorder={onReorder}
        />
      ))}
    </ul>
  );
}

interface TaskRowProps {
  task: Task;
  onTaskUpdated: (task: Task) => void;
  onTaskDeleted: (id: number) => void;
  onReorder?: (draggedId: number, targetId: number) => void;
}

// "title": quick title-only edit from a double-click (saves on blur).
// "all":   Edit button, editing title, priority, and assignee together.
type EditMode = "title" | "all" | null;

function TaskRow({
  task,
  onTaskUpdated,
  onTaskDeleted,
  onReorder,
}: TaskRowProps) {
  const [editMode, setEditMode] = useState<EditMode>(null);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftPriority, setDraftPriority] = useState<Task["priority"]>(
    task.priority,
  );
  const [draftAssignee, setDraftAssignee] = useState(task.assignee);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditing = editMode !== null;

  const titleId = useId();
  const priorityId = useId();
  const assigneeId = useId();
  const errorId = useId();

  // Set when we close the editor on purpose (Escape, Cancel, or after a
  // save), so the input's blur on the way out doesn't trigger a second save.
  const isClosingRef = useRef(false);

  function startEditing(mode: "title" | "all") {
    isClosingRef.current = false;
    setDraftTitle(task.title);
    setDraftPriority(task.priority);
    setDraftAssignee(task.assignee);
    setError(null);
    setEditMode(mode);
  }

  function closeEditor() {
    isClosingRef.current = true;
    setEditMode(null);
    setError(null);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete “${task.title}”? This can't be undone.`)) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });

      if (!res.ok) {
        // Use the API's own error message when it sends one.
        const data: { error?: string } | null = await res
          .json()
          .catch(() => null);
        throw new Error(
          data?.error ?? `Request failed: ${res.status} ${res.statusText}`,
        );
      }

      // The row unmounts once the parent removes it, so no state to reset.
      onTaskDeleted(task.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setIsDeleting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveChanges();
  }

  // Shared by Enter (form submit), the Save button, and title blur.
  async function saveChanges() {
    if (isSaving) return;

    const newTitle = draftTitle.trim();
    const newAssignee = draftAssignee.trim();

    if (!newTitle) {
      setError("Title can't be empty.");
      return;
    }
    if (editMode === "all" && !newAssignee) {
      setError("Assignee can't be empty.");
      return;
    }

    // Send only the fields that actually changed.
    const updates: Partial<Omit<Task, "id">> = {};
    if (newTitle !== task.title) updates.title = newTitle;
    if (editMode === "all") {
      if (draftPriority !== task.priority) updates.priority = draftPriority;
      if (newAssignee !== task.assignee) updates.assignee = newAssignee;
    }

    if (Object.keys(updates).length === 0) {
      closeEditor();
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        // Use the API's own error message when it sends one.
        const data: { error?: string } | null = await res
          .json()
          .catch(() => null);
        throw new Error(
          data?.error ?? `Request failed: ${res.status} ${res.statusText}`,
        );
      }

      const updatedTask: Task = await res.json();
      onTaskUpdated(updatedTask);
      closeEditor();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSaving(false);
    }
  }

  function clearError() {
    if (error) setError(null);
  }

  return (
    <li
      className={styles.row}
      draggable={Boolean(onReorder) && !isEditing}
      onDragStart={(event) =>
        event.dataTransfer.setData("text/plain", String(task.id))
      }
      onDragOver={(event) => {
        // Allowing the drop is what makes this row a drop target.
        if (onReorder) event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        const draggedId = Number(event.dataTransfer.getData("text/plain"));
        onReorder?.(draggedId, task.id);
      }}
    >
      <span
        className={styles.dot}
        data-status={task.status}
        title={statusLabels[task.status]}
        aria-hidden="true"
      />
      <span className={styles.srOnly}>{statusLabels[task.status]}: </span>

      {isEditing ? (
        <form
          className={styles.editForm}
          onSubmit={handleSubmit}
          onKeyDown={(event) => {
            if (event.key === "Escape") closeEditor();
          }}
          noValidate
        >
          <label htmlFor={titleId} className={styles.srOnly}>
            Task title
          </label>
          <input
            id={titleId}
            type="text"
            className={styles.editInput}
            value={draftTitle}
            onChange={(event) => {
              setDraftTitle(event.target.value);
              clearError();
            }}
            onBlur={() => {
              // Blur-to-save only for the quick title edit; in the full
              // editor, moving to the next field must not save.
              if (editMode === "title" && !isClosingRef.current) {
                void saveChanges();
              }
            }}
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
          />

          {editMode === "all" && (
            <>
              <label htmlFor={priorityId} className={styles.srOnly}>
                Priority
              </label>
              <select
                id={priorityId}
                className={styles.editSelect}
                value={draftPriority}
                onChange={(event) => {
                  setDraftPriority(
                    Number(event.target.value) as Task["priority"],
                  );
                  clearError();
                }}
              >
                {([1, 2, 3] as const).map((level) => (
                  <option key={level} value={level}>
                    P{level} · {priorityLabels[level]}
                  </option>
                ))}
              </select>

              <label htmlFor={assigneeId} className={styles.srOnly}>
                Assignee
              </label>
              <input
                id={assigneeId}
                type="text"
                className={styles.editAssignee}
                value={draftAssignee}
                placeholder="Assignee"
                onChange={(event) => {
                  setDraftAssignee(event.target.value);
                  clearError();
                }}
              />
            </>
          )}

          <button
            type="submit"
            className={styles.saveButton}
            disabled={isSaving}
            // Keep focus in the input so clicking doesn't blur-save first.
            onMouseDown={(event) => event.preventDefault()}
          >
            {isSaving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={closeEditor}
            disabled={isSaving}
            onMouseDown={(event) => event.preventDefault()}
          >
            Cancel
          </button>
          {error && (
            <p id={errorId} className={styles.editError} role="alert">
              {error}
            </p>
          )}
        </form>
      ) : (
        <span
          className={styles.title}
          onDoubleClick={() => startEditing("title")}
          title="Double-click to edit"
        >
          {task.title}
        </span>
      )}

      {/* In the full editor these are edited above, so hide the read-only copies. */}
      {editMode !== "all" && (
        <>
          <span className={styles.priority}>
            P{task.priority} · {priorityLabels[task.priority]}
          </span>
          <span className={styles.assignee}>{task.assignee}</span>
        </>
      )}

      {!isEditing && (
        <>
          <Link
            href={`/tasks/${task.id}`}
            prefetch={false}
            className={styles.openLink}
            aria-label={`Open “${task.title}”`}
          >
            Open &rarr;
          </Link>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => startEditing("all")}
            disabled={isDeleting}
            aria-label={`Edit “${task.title}”`}
          >
            Edit
          </button>
          <button
            type="button"
            className={styles.deleteButton}
            onClick={handleDelete}
            disabled={isDeleting}
            aria-label={`Delete “${task.title}”`}
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </>
      )}

      {!isEditing && error && (
        <p className={styles.rowError} role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
