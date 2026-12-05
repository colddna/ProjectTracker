import styles from "./tasks.module.css";

export default function Loading() {
  return (
    <main className={styles.page}>
      <div className="container">
        <h1 className={styles.heading}>Tasks</h1>
        <p className={styles.status}>Loading tasks…</p>
      </div>
    </main>
  );
}
