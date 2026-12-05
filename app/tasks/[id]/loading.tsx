import styles from "../tasks.module.css";

export default function Loading() {
  return (
    <main className={styles.page}>
      <div className="container">
        <p className={styles.status}>Loading task…</p>
      </div>
    </main>
  );
}
