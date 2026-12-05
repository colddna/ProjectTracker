export interface Task {
  id: number;
  title: string;
  status: "not-started" | "in-progress" | "on-hold" | "completed";
  priority: 1 | 2 | 3;
  assignee: string;
}

export const statusOrder: Task["status"][] = [
  "not-started",
  "in-progress",
  "on-hold",
  "completed",
];

export const statusLabels: Record<Task["status"], string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  "on-hold": "On hold",
  completed: "Completed",
};

export const priorityLabels: Record<Task["priority"], string> = {
  1: "High",
  2: "Medium",
  3: "Low",
};
