"use client";

import Link from "next/link";
import { priorityLabels, statusLabels, type Task } from "./shared";
import styles from "./TaskBoard.module.css";

const columns: { title: string; statuses: Task["status"][] }[] = [
  { title: "To do", statuses: ["not-started", "on-hold"] },
  { title: "In progress", statuses: ["in-progress"] },
  { title: "Done", statuses: ["completed"] },
];

interface TaskBoardProps {
  tasks: Task[];
}

export default function TaskBoard({ tasks }: TaskBoardProps) {
  return (
    <div className={styles.board}>
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) =>
          column.statuses.includes(task.status),
        );

        return (
          <section key={column.title} className={styles.column}>
            <h2 className={styles.columnHeading}>
              {column.title}
              <span className={styles.count}>{columnTasks.length}</span>
            </h2>

            {columnTasks.length === 0 ? (
              <p className={styles.empty}>No tasks</p>
            ) : (
              columnTasks.map((task) => (
                <article key={task.id} className={styles.card}>
                  <h3 className={styles.title}>
                    <Link
                      href={`/tasks/${task.id}`}
                      prefetch={false}
                      className={styles.titleLink}
                    >
                      {task.title}
                    </Link>
                  </h3>
                  <div className={styles.meta}>
                    <span className={styles.badge} data-status={task.status}>
                      {statusLabels[task.status]}
                    </span>
                    <span className={styles.priority}>
                      P{task.priority} · {priorityLabels[task.priority]}
                    </span>
                  </div>
                  <p className={styles.assignee}>
                    Assigned to {task.assignee}
                  </p>
                </article>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}
