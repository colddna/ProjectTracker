import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <main>
      <section className="page-intro">
        <div className="container">
          <h1>About</h1>
          <p className="page-lead">
            Project Tracker is a simple task board that shows what your team
            is working on, who owns each task, and where it stands. This page
            is a placeholder; more details are coming soon.
          </p>
        </div>
      </section>
    </main>
  );
}
