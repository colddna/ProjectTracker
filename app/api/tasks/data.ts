import type { Task } from "@/app/tasks/shared";

export const tasks: Task[] = [
  {
    id: 1,
    title: "Draft the project brief",
    status: "completed",
    priority: 1,
    assignee: "Maya Chen",
  },
  {
    id: 2,
    title: "Design the task card layout",
    status: "in-progress",
    priority: 2,
    assignee: "Jordan Lee",
  },
  {
    id: 3,
    title: "Review copy with stakeholders",
    status: "on-hold",
    priority: 2,
    assignee: "Priya Patel",
  },
  {
    id: 4,
    title: "Set up status filters",
    status: "not-started",
    priority: 3,
    assignee: "Sam Rivera",
  },
];
