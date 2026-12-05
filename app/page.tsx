"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Task {
  id: number;
  title: string;
  status: "not-started" | "in-progress" | "on-hold" | "completed";
  priority: 1 | 2 | 3;
  assignee: string;
}

const statusLabels: Record<Task["status"], string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  "on-hold": "On hold",
  completed: "Completed",
};

const priorityLabels: Record<Task["priority"], string> = {
  1: "High",
  2: "Medium",
  3: "Low",
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTasks() {
      try {
        const res = await fetch("/api/tasks", { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        }
        const data: Task[] = await res.json();
        setTasks(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadTasks();
    return () => controller.abort();
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="container">
          <h1>Every task, on one clear board.</h1>
          <p className="hero-subhead">
            See what your team is working on this week, who owns it, and
            what needs attention next.
          </p>
          <Link href="/tasks" className="btn-primary">
            Add a task
          </Link>
        </div>
      </section>

      <section className="tasks" aria-labelledby="tasks-heading">
        <div className="container">
          <h2 id="tasks-heading">This week&rsquo;s tasks</h2>
          {isLoading ? (
            <p className="tasks-status">Loading tasks…</p>
          ) : error ? (
            <p className="tasks-error" role="alert">
              Couldn&rsquo;t load tasks: {error}
            </p>
          ) : (
            <ul className="task-grid">
              {tasks.map((task) => (
                <li key={task.id} className="task-card">
                  <div className="task-meta">
                    <span className={`status-pill status-${task.status}`}>
                      {statusLabels[task.status]}
                    </span>
                    <span className="task-priority">
                      P{task.priority} · {priorityLabels[task.priority]}
                    </span>
                  </div>
                  <h3 className="task-title">{task.title}</h3>
                  <p className="task-assignee">Assigned to {task.assignee}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
