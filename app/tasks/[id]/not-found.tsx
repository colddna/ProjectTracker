import Link from "next/link";
import styles from "../tasks.module.css";

// Rendered when app/tasks/[id]/page.tsx calls notFound(), e.g. for
// /tasks/does-not-exist or a task that was deleted. Server component.
// Reuses the board's empty-state card so the two feel like one design.
export default function TaskNotFound() {
  return (
    <main className={styles.page}>
      <div className="container">
        <div className={styles.emptyState}>
          <div className={styles.emptyCard}>
            <h1 className={styles.emptyHeading}>Task not found</h1>
            <p className={styles.emptyText}>
              This task doesn&rsquo;t exist or may have been deleted.
            </p>
            <Link href="/tasks" className={styles.emptyButton}>
              &larr; Back to board
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
