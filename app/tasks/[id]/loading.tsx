import styles from "../tasks.module.css";

// Skeleton for the task detail page. It renders the SAME elements and classes
// as app/tasks/[id]/page.tsx (back-link <p>, <h1 className={styles.heading}>,
// a <dl> of Status / Priority / Assignee), so every line takes exactly the
// space the real content will. Only the bars inside are placeholders, which
// keeps the swap to real content from jumping.
// Server component: no "use client", no JavaScript in the browser.

const fields = [
  { labelWidth: "3.5em", value: { width: "6em", pill: true } }, // Status
  { labelWidth: "4em", value: { width: "7.5em", pill: false } }, // Priority
  { labelWidth: "4.5em", value: { width: "9em", pill: false } }, // Assignee
];

export default function Loading() {
  return (
    <main className={styles.page}>
      <style>{`
        /* Low-opacity tint of the text color: reads as "content goes here"
           in both light and dark mode, never as a broken gray box. */
        .skeleton-bar {
          display: inline-block;
          height: 0.75em;
          vertical-align: middle;
          border-radius: 4px;
          background: color-mix(in srgb, currentColor 10%, transparent);
          animation: skeleton-pulse 1.8s ease-in-out infinite;
        }

        .skeleton-title {
          height: 0.7em;
          border-radius: 8px;
        }

        .skeleton-pill {
          height: 22px;
          border-radius: 999px;
          background: color-mix(in srgb, currentColor 14%, transparent);
        }

        .skeleton-sr {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
        }

        @keyframes skeleton-pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.45;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .skeleton-bar {
            animation: none;
          }
        }
      `}</style>

      <div className="container" role="status">
        <span className="skeleton-sr">Loading task…</span>

        <div aria-hidden="true">
          {/* "← All tasks" link */}
          <p>
            <span className="skeleton-bar" style={{ width: "5.5em" }} />
          </p>

          <article>
            <h1 className={styles.heading}>
              <span
                className="skeleton-bar skeleton-title"
                style={{ width: "min(14em, 85%)" }}
              />
            </h1>

            <dl>
              {fields.map((field, index) => (
                <div key={index}>
                  <dt>
                    <span
                      className="skeleton-bar"
                      style={{
                        width: field.labelWidth,
                        animationDelay: `${index * 150}ms`,
                      }}
                    />
                  </dt>
                  <dd>
                    <span
                      className={
                        field.value.pill
                          ? "skeleton-bar skeleton-pill"
                          : "skeleton-bar"
                      }
                      style={{
                        width: field.value.width,
                        animationDelay: `${index * 150 + 75}ms`,
                      }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        </div>
      </div>
    </main>
  );
}
