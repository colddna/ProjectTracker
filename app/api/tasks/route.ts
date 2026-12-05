import { connection } from "next/server";
import { statusOrder, type Task } from "@/app/tasks/shared";
import { tasks } from "./data";

export async function GET() {
  // Read the array on every request. Without this, Cache Components
  // prerenders this handler at build time, and tasks added with POST
  // would never show up in production.
  await connection();
  return Response.json(tasks);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  if (typeof body !== "object" || body === null) {
    return Response.json(
      { error: "Request body must be a JSON object" },
      { status: 400 },
    );
  }

  const { title, status, priority, assignee } = body as Record<
    string,
    unknown
  >;

  if (typeof title !== "string" || title.trim() === "") {
    return Response.json(
      { error: "title is required and must be a non-empty string" },
      { status: 400 },
    );
  }

  const newTask: Task = {
    id: tasks.reduce((maxId, task) => Math.max(maxId, task.id), 0) + 1,
    title: title.trim(),
    status: statusOrder.includes(status as Task["status"])
      ? (status as Task["status"])
      : "not-started",
    priority: priority === 1 || priority === 2 || priority === 3 ? priority : 2,
    assignee:
      typeof assignee === "string" && assignee.trim() !== ""
        ? assignee.trim()
        : "Unassigned",
  };

  tasks.push(newTask);

  return Response.json(newTask, { status: 201 });
}
