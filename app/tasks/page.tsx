import type { Metadata } from "next";
import { headers } from "next/headers";
import { type Task } from "./shared";
import TaskView from "./TaskView";
import styles from "./tasks.module.css";

export const metadata: Metadata = {
  title: "Tasks",
};

export default async function TasksPage() {
  // Server-side fetch needs an absolute URL, so build it from the request.
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";

  const res = await fetch(`${protocol}://${host}/api/tasks`);

  if (!res.ok) {
    return (
      <main className={styles.page}>
        <div className="container">
          <h1 className={styles.heading}>Tasks</h1>
          <p className={styles.error} role="alert">
            Couldn&rsquo;t load tasks: Request failed: {res.status}{" "}
            {res.statusText}
          </p>
        </div>
      </main>
    );
  }

  const data: Task[] = await res.json();
  const tasks: Task[] = data.map((item) => ({
    id: item.id,
    title: item.title,
    status: item.status,
    priority: item.priority,
    assignee: item.assignee,
  }));

  return (
    <main className={styles.page}>
      <div className="container">
        <h1 className={styles.heading}>Tasks</h1>
        <TaskView tasks={tasks} />
      </div>
    </main>
  );
}
