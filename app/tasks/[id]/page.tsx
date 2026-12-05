import Link from "next/link";
import { notFound } from "next/navigation";
import { priorityLabels, statusLabels, type Task } from "../shared";
import styles from "../tasks.module.css";

export default async function TaskDetailPage({
  params,
}: PageProps<"/tasks/[id]">) {
  const { id } = await params;

  // Server-side fetch needs the full URL, not a relative path.
  let res: Response;
  try {
    res = await fetch(
      `http://localhost:3000/api/tasks/${encodeURIComponent(id)}`,
    );
  } catch {
    notFound();
  }

  if (!res.ok) {
    notFound();
  }

  const task: Task = await res.json();

  return (
    <main className={styles.page}>
      <div className="container">
        <p>
          <Link href="/tasks">&larr; All tasks</Link>
        </p>

        <article>
          <h1 className={styles.heading}>{task.title}</h1>

          <dl>
            <dt>Status</dt>
            <dd>
              <span className={`status-pill status-${task.status}`}>
                {statusLabels[task.status]}
              </span>
            </dd>

            <dt>Priority</dt>
            <dd>
              P{task.priority} · {priorityLabels[task.priority]}
            </dd>

            <dt>Assignee</dt>
            <dd>{task.assignee}</dd>
          </dl>
        </article>
      </div>
    </main>
  );
}
