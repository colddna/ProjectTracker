import { statusOrder, type Task } from "@/app/tasks/shared";
import { tasks } from "../data";

function findTask(id: string) {
  return tasks.find((t) => String(t.id) === id);
}

function badRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

function notFound(id: string) {
  return Response.json({ error: `Task ${id} not found` }, { status: 404 });
}

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/tasks/[id]">,
) {
  const { id } = await ctx.params;

  const task = findTask(id);
  if (!task) {
    return notFound(id);
  }

  return Response.json(task);
}

export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/tasks/[id]">,
) {
  const { id } = await ctx.params;

  const task = findTask(id);
  if (!task) {
    return notFound(id);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Request body must be valid JSON");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return badRequest("Request body must be a JSON object");
  }

  const { title, status, priority, assignee } = body as Record<
    string,
    unknown
  >;
  const updates: Partial<Omit<Task, "id">> = {};

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      return badRequest("title must be a non-empty string");
    }
    updates.title = title.trim();
  }

  if (status !== undefined) {
    if (!statusOrder.includes(status as Task["status"])) {
      return badRequest(`status must be one of: ${statusOrder.join(", ")}`);
    }
    updates.status = status as Task["status"];
  }

  if (priority !== undefined) {
    if (priority !== 1 && priority !== 2 && priority !== 3) {
      return badRequest("priority must be 1, 2, or 3");
    }
    updates.priority = priority;
  }

  if (assignee !== undefined) {
    if (typeof assignee !== "string" || assignee.trim() === "") {
      return badRequest("assignee must be a non-empty string");
    }
    updates.assignee = assignee.trim();
  }

  if (Object.keys(updates).length === 0) {
    return badRequest(
      "Provide at least one of: title, status, priority, assignee",
    );
  }

  // Mutates the object inside the shared in-memory array, so GET sees it too.
  Object.assign(task, updates);

  return Response.json(task);
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/tasks/[id]">,
) {
  const { id } = await ctx.params;

  const index = tasks.findIndex((t) => String(t.id) === id);
  if (index === -1) {
    return notFound(id);
  }

  tasks.splice(index, 1);

  // 204 No Content: success, with no response body.
  return new Response(null, { status: 204 });
}
