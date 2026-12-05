import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <main>
      <section className="page-intro">
        <div className="container">
          <h1>Projects</h1>
          <p className="page-lead">
            Your projects will be listed here. This page is a placeholder for
            now.
          </p>
        </div>
      </section>
    </main>
  );
}
