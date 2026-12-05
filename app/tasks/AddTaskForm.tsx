"use client";

import { useId, useState, type FormEvent, type Ref } from "react";
import type { Task } from "./shared";
import styles from "./AddTaskForm.module.css";

interface AddTaskFormProps {
  onTaskAdded: (task: Task) => void;
  // Optional: lets a parent focus the title input (e.g. from an empty state).
  inputRef?: Ref<HTMLInputElement>;
}

export default function AddTaskForm({
  onTaskAdded,
  inputRef,
}: AddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inputId = useId();
  const errorId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Enter a task title.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmedTitle }),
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

      const newTask: Task = await res.json();
      onTaskAdded(newTask);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label htmlFor={inputId} className={styles.label}>
        New task
      </label>
      <div className={styles.row}>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          className={styles.input}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError(null);
          }}
          placeholder="What needs doing?"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <button type="submit" className={styles.button} disabled={isSubmitting}>
          {isSubmitting ? "Adding…" : "Add task"}
        </button>
      </div>
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
