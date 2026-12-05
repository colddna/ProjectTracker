// Skeleton shown while a task detail page loads. It mirrors the real page:
// back link, title, then Status (pill), Priority, and Assignee.
// Server component: no "use client", no state, no JavaScript in the browser.

const fields = [
  { labelWidth: 52, valueWidth: 96, isPill: true }, // Status
  { labelWidth: 60, valueWidth: 110, isPill: false }, // Priority
  { labelWidth: 68, valueWidth: 140, isPill: false }, // Assignee
];

export default function Loading() {
  return (
    <main className="task-skeleton">
      <style>{`
        .task-skeleton {
          padding: 64px 0 80px;
        }

        .task-skeleton-bar {
          border-radius: 6px;
          background: linear-gradient(
            90deg,
            var(--surface) 0%,
            var(--border) 50%,
            var(--surface) 100%
          );
          background-size: 200% 100%;
          animation: task-skeleton-shimmer 1.6s ease-in-out infinite;
        }

        .task-skeleton-back {
          width: 92px;
          height: 14px;
          margin-bottom: 20px;
        }

        .task-skeleton-title {
          width: min(440px, 85%);
          height: 38px;
          margin-bottom: 32px;
          border-radius: 8px;
        }

        .task-skeleton-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .task-skeleton-label {
          height: 12px;
        }

        .task-skeleton-value {
          height: 18px;
        }

        .task-skeleton-pill {
          height: 22px;
          border-radius: 999px;
        }

        .task-skeleton-sr {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
        }

        @keyframes task-skeleton-shimmer {
          from {
            background-position: 100% 0;
          }
          to {
            background-position: -100% 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .task-skeleton-bar {
            animation: none;
            background: var(--border);
          }
        }
      `}</style>

      <div className="container" role="status">
        <span className="task-skeleton-sr">Loading task…</span>

        <div aria-hidden="true">
          <div className="task-skeleton-bar task-skeleton-back" />
          <div className="task-skeleton-bar task-skeleton-title" />

          {fields.map((field, index) => (
            <div key={index} className="task-skeleton-field">
              <div
                className="task-skeleton-bar task-skeleton-label"
                style={{
                  width: field.labelWidth,
                  animationDelay: `${index * 120}ms`,
                }}
              />
              <div
                className={`task-skeleton-bar ${
                  field.isPill ? "task-skeleton-pill" : "task-skeleton-value"
                }`}
                style={{
                  width: field.valueWidth,
                  animationDelay: `${index * 120 + 60}ms`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
