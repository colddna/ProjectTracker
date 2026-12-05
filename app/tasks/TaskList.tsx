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

function TaskRow({
  task,
  onTaskUpdated,
  onTaskDeleted,
  onReorder,
}: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const inputId = useId();
  const errorId = useId();

  // Set when we close the editor on purpose (Escape, Cancel, or after a
  // save), so the input's blur on the way out doesn't trigger a second save.
  const isClosingRef = useRef(false);

  function startEditing() {
    isClosingRef.current = false;
    setDraft(task.title);
    setError(null);
    setIsEditing(true);
  }

  function closeEditor() {
    isClosingRef.current = true;
    setIsEditing(false);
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
    void saveTitle();
  }

  // Shared by Enter (form submit), the Save button, and blur.
  async function saveTitle() {
    if (isSaving) return;

    const newTitle = draft.trim();
    if (!newTitle) {
      setError("Title can't be empty.");
      return;
    }
    if (newTitle === task.title) {
      closeEditor();
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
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
        <form className={styles.editForm} onSubmit={handleSubmit} noValidate>
          <label htmlFor={inputId} className={styles.srOnly}>
            Task title
          </label>
          <input
            id={inputId}
            type="text"
            className={styles.editInput}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeEditor();
            }}
            onBlur={() => {
              if (!isClosingRef.current) void saveTitle();
            }}
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
          />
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
          onDoubleClick={startEditing}
          title="Double-click to edit"
        >
          {task.title}
        </span>
      )}

      <span className={styles.priority}>
        P{task.priority} · {priorityLabels[task.priority]}
      </span>
      <span className={styles.assignee}>{task.assignee}</span>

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
            onClick={startEditing}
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
