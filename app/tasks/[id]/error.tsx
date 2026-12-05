"use client"; // Error boundaries must be Client Components.

import Link from "next/link";
import { useEffect } from "react";

// Shown when something in /tasks/[id] throws. Next.js passes the thrown value
// and a retry() function that re-fetches and re-renders the page.
export default function TaskError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Keep the full error in the browser console for debugging.
    console.error(error);
  }, [error]);

  // The docs type `error` as unknown: narrow it before reading .message.
  const message =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected error occurred.";
  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : "";

  return (
    <main className="task-error">
      <style>{`
        .task-error {
          padding: 64px 0 80px;
        }

        .task-error-back {
          display: inline-block;
          margin-bottom: 20px;
          font-size: 0.875rem;
          color: var(--muted);
        }

        .task-error-back:hover {
          color: var(--foreground);
          text-decoration: underline;
        }

        .task-error-panel {
          max-width: 560px;
          padding: 24px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-left: 4px solid #dc2626;
          border-radius: 12px;
        }

        .task-error-heading {
          font-size: clamp(1.5rem, 3.5vw, 2rem);
          line-height: 1.2;
          letter-spacing: -0.02em;
          margin-bottom: 10px;
        }

        .task-error-message {
          color: var(--muted);
          overflow-wrap: anywhere;
        }

        .task-error-digest {
          margin-top: 6px;
          font-family: var(--font-geist-mono), monospace;
          font-size: 0.75rem;
          color: var(--muted);
        }

        .task-error-button {
          margin-top: 20px;
          padding: 10px 18px;
          font: inherit;
          font-weight: 600;
          color: var(--accent-text);
          background: var(--accent);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }

        .task-error-button:hover {
          background: var(--accent-hover);
        }

        .task-error-button:focus-visible,
        .task-error-back:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 3px;
        }
      `}</style>

      <div className="container">
        <Link href="/tasks" className="task-error-back">
          &larr; All tasks
        </Link>

        <div className="task-error-panel" role="alert">
          <h1 className="task-error-heading">
            We couldn&rsquo;t load this task
          </h1>
          <p className="task-error-message">{message}</p>
          {digest && <p className="task-error-digest">Error ID: {digest}</p>}

          <button
            type="button"
            className="task-error-button"
            onClick={() => retry()}
          >
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}
