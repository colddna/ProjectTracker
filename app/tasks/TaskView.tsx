"use client";

import { useEffect, useRef, useState } from "react";
import AddTaskForm from "./AddTaskForm";
import { statusLabels, statusOrder, type Task } from "./shared";
import TaskBoard from "./TaskBoard";
import TaskList from "./TaskList";
import styles from "./tasks.module.css";

const STORAGE_KEY = "projecttracker.tasks";

// Returns the saved tasks, or null if nothing usable is stored.
function readStoredTasks(): Task[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Task[]) : null;
  } catch {
    // Corrupt JSON or storage blocked (e.g. some private-browsing modes).
    return null;
  }
}

type StatusFilter = "all" | Task["status"];
type SortKey = "manual" | "priority" | "title" | "assignee";
type ViewMode = "list" | "board";

interface Option<T extends string> {
  value: T;
  label: string;
}

const filterOptions: Option<StatusFilter>[] = [
  { value: "all", label: "All" },
  ...statusOrder.map((status) => ({
    value: status,
    label: statusLabels[status],
  })),
];

const sortOptions: Option<SortKey>[] = [
  { value: "manual", label: "Manual" },
  { value: "priority", label: "Priority" },
  { value: "title", label: "Title" },
  { value: "assignee", label: "Assignee" },
];

const viewOptions: Option<ViewMode>[] = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
];

function applyFilterAndSort(
  tasks: Task[],
  filter: StatusFilter,
  sort: SortKey,
): Task[] {
  const filtered =
    filter === "all" ? tasks : tasks.filter((task) => task.status === filter);

  // Manual: keep the saved array order (set by drag and drop).
  if (sort === "manual") return filtered;

  // Copy before sorting so the original array (the prop) is never mutated.
  return [...filtered].sort((a, b) => {
    if (sort === "priority") {
      // 1 = High comes first; ties are broken alphabetically by title.
      return a.priority - b.priority || a.title.localeCompare(b.title);
    }
    return a[sort].localeCompare(b[sort]);
  });
}

interface ToggleGroupProps<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

function ToggleGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: ToggleGroupProps<T>) {
  return (
    <div className={styles.controlGroup}>
      <span className={styles.controlLabel}>{label}</span>
      <div className={styles.buttonGroup} role="group" aria-label={label}>
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              className={
                isActive
                  ? `${styles.toggle} ${styles.toggleActive}`
                  : styles.toggle
              }
              aria-pressed={isActive}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface TaskViewProps {
  tasks: Task[];
}

export default function TaskView({ tasks }: TaskViewProps) {
  // Start from the server-fetched tasks; tasks added with the form are
  // appended here so they show up without a page reload.
  const [taskList, setTaskList] = useState<Task[]>(tasks);
  // Becomes true once localStorage has been read, so the save effect
  // never overwrites stored tasks with the server list before that.
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("priority");
  const [view, setView] = useState<ViewMode>("list");

  // Lets the empty state's "Add a task" button put the cursor in the form.
  const addTaskInputRef = useRef<HTMLInputElement>(null);

  // 1) On mount: seed state from localStorage, if anything is saved there.
  // localStorage only exists in the browser, so it can't be read during the
  // server render or in useState's initializer (that would cause a hydration
  // mismatch). Reading it once after mount is the intended exception to
  // the set-state-in-effect lint rule.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const storedTasks = readStoredTasks();
    if (storedTasks) {
      setTaskList(storedTasks);
    }
    setHasLoadedStorage(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // 2) Whenever the task list changes: save it to localStorage.
  useEffect(() => {
    if (!hasLoadedStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(taskList));
    } catch {
      // Storage full or blocked; the app still works, just without saving.
    }
  }, [taskList, hasLoadedStorage]);

  const visibleTasks = applyFilterAndSort(taskList, filter, sort);

  function handleTaskAdded(task: Task) {
    setTaskList((current) => [...current, task]);
  }

  function handleTaskUpdated(updatedTask: Task) {
    setTaskList((current) =>
      current.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    );
  }

  function handleTaskDeleted(id: number) {
    setTaskList((current) => current.filter((task) => task.id !== id));
  }

  function handleReorder(draggedId: number, targetId: number) {
    setTaskList((current) => {
      const from = current.findIndex((task) => task.id === draggedId);
      const to = current.findIndex((task) => task.id === targetId);
      if (from === -1 || to === -1 || from === to) return current;

      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  return (
    <>
      <AddTaskForm onTaskAdded={handleTaskAdded} inputRef={addTaskInputRef} />

      {taskList.length === 0 ? (
        // No tasks at all (different from "no tasks match this filter").
        <div className={styles.emptyState}>
          <div className={styles.emptyCard}>
            <h2 className={styles.emptyHeading}>No tasks yet</h2>
            <p className={styles.emptyText}>
              Add your first task to start tracking your team&rsquo;s work.
            </p>
            <button
              type="button"
              className={styles.emptyButton}
              onClick={() => addTaskInputRef.current?.focus()}
            >
              Add a task
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.controls}>
            <ToggleGroup
              label="Filter"
              options={filterOptions}
              value={filter}
              onChange={setFilter}
            />
            <ToggleGroup
              label="Sort by"
              options={sortOptions}
              value={sort}
              onChange={setSort}
            />
            <ToggleGroup
              label="View"
              options={viewOptions}
              value={view}
              onChange={setView}
            />
          </div>

          {/* Dragging only works in List view with Manual sort; say so. */}
          {view === "list" && visibleTasks.length > 1 && (
            <p className={styles.hint}>
              {sort === "manual"
                ? "Drag a task onto another to reorder."
                : "Tip: choose Manual sort to drag tasks into your own order."}
            </p>
          )}

          {visibleTasks.length === 0 ? (
            <p className={styles.status}>No tasks match this filter.</p>
          ) : view === "list" ? (
            <TaskList
              tasks={visibleTasks}
              onTaskUpdated={handleTaskUpdated}
              onTaskDeleted={handleTaskDeleted}
              onReorder={sort === "manual" ? handleReorder : undefined}
            />
          ) : (
            <TaskBoard tasks={visibleTasks} />
          )}
        </>
      )}
    </>
  );
}
