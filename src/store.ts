import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Assignee, Tag, Task, ColumnId, Priority, SortMode, Filters, UndoSnapshot,
} from './types';
import {
  DEFAULT_ASSIGNEES, DEFAULT_TAGS, seedTasks, seedColumnOrder,
  uid, nextColor,
} from './seed';

interface BoardState {
  tasks: Record<string, Task>;
  columnOrder: Record<ColumnId, string[]>;
  assignees: Assignee[];
  tags: Tag[];
  sortPref: Record<ColumnId, SortMode>;
  // non-persisted
  filters: Filters;
  undo: UndoSnapshot | null;

  // task ops
  addTask: (column: ColumnId) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, to: ColumnId, viaDnd?: boolean) => void;
  reorderWithinColumn: (column: ColumnId, fromId: string, toId: string | null) => void;
  moveToColumnAt: (id: string, to: ColumnId, beforeId: string | null) => void;

  // pools
  addAssignee: (name: string) => string;
  addTag: (name: string) => string;

  // sort
  setSort: (column: ColumnId, mode: SortMode) => void;

  // filters
  setSearch: (s: string) => void;
  togglePriority: (p: Priority) => void;
  toggleAssigneeFilter: (id: string) => void;
  toggleTagFilter: (id: string) => void;
  clearFilters: () => void;

  // undo
  performUndo: () => void;
  dismissUndo: () => void;
}

const ALL_PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];

function emptyFilters(): Filters {
  return { search: '', priorities: [...ALL_PRIORITIES], assigneeIds: [], tagIds: [] };
}

function snapshotOrder(order: Record<ColumnId, string[]>): Record<ColumnId, string[]> {
  return { backlog: [...order.backlog], inProgress: [...order.inProgress], done: [...order.done] };
}

export const useBoard = create<BoardState>()(
  persist(
    (set) => {
      const initialTasks = seedTasks();
      const tasksMap: Record<string, Task> = {};
      for (const t of initialTasks) tasksMap[t.id] = t;

      return {
        tasks: tasksMap,
        columnOrder: seedColumnOrder(initialTasks),
        assignees: DEFAULT_ASSIGNEES,
        tags: DEFAULT_TAGS,
        sortPref: { backlog: 'default', inProgress: 'default', done: 'default' },
        filters: emptyFilters(),
        undo: null,

        addTask: (column) => {
          const id = uid('task');
          const task: Task = {
            id, title: 'New task', description: '', priority: 'Medium',
            dueDate: null, tagId: null, assigneeId: null, column,
          };
          set((s) => ({
            tasks: { ...s.tasks, [id]: task },
            columnOrder: { ...s.columnOrder, [column]: [...s.columnOrder[column], id] },
          }));
          return id;
        },

        updateTask: (id, patch) => set((s) => {
          const cur = s.tasks[id];
          if (!cur) return s;
          return { tasks: { ...s.tasks, [id]: { ...cur, ...patch } } };
        }),

        deleteTask: (id) => set((s) => {
          const task = s.tasks[id];
          if (!task) return s;
          const undo: UndoSnapshot = {
            type: 'delete',
            message: 'Task deleted. Undo?',
            task: { ...task },
            prevColumnOrder: snapshotOrder(s.columnOrder),
          };
          const tasks = { ...s.tasks };
          delete tasks[id];
          const columnOrder = { ...s.columnOrder };
          columnOrder[task.column] = columnOrder[task.column].filter((t) => t !== id);
          return { tasks, columnOrder, undo };
        }),

        moveTask: (id, to) => set((s) => {
          const task = s.tasks[id];
          if (!task || task.column === to) return s;
          const undo: UndoSnapshot = {
            type: 'move',
            message: `Moved to ${to === 'inProgress' ? 'In Progress' : to === 'done' ? 'Done' : 'Backlog'}. Undo?`,
            task: { ...task },
            prevColumnOrder: snapshotOrder(s.columnOrder),
          };
          const columnOrder = { ...s.columnOrder };
          columnOrder[task.column] = columnOrder[task.column].filter((t) => t !== id);
          columnOrder[to] = [...columnOrder[to], id];
          return {
            tasks: { ...s.tasks, [id]: { ...task, column: to } },
            columnOrder, undo,
          };
        }),

        // drag reorder inside same column (manual order)
        reorderWithinColumn: (column, fromId, toId) => set((s) => {
          const arr = [...s.columnOrder[column]];
          const fromIdx = arr.indexOf(fromId);
          if (fromIdx === -1) return s;
          arr.splice(fromIdx, 1);
          if (toId === null) {
            arr.push(fromId);
          } else {
            const toIdx = arr.indexOf(toId);
            arr.splice(toIdx === -1 ? arr.length : toIdx, 0, fromId);
          }
          return { columnOrder: { ...s.columnOrder, [column]: arr } };
        }),

        // drag across columns to a specific position; records undo
        moveToColumnAt: (id, to, beforeId) => set((s) => {
          const task = s.tasks[id];
          if (!task) return s;
          const from = task.column;
          if (from === to) {
            // same-column reposition, no undo
            const arr = [...s.columnOrder[to]];
            const fromIdx = arr.indexOf(id);
            if (fromIdx !== -1) arr.splice(fromIdx, 1);
            if (beforeId === null) arr.push(id);
            else {
              const bIdx = arr.indexOf(beforeId);
              arr.splice(bIdx === -1 ? arr.length : bIdx, 0, id);
            }
            return { columnOrder: { ...s.columnOrder, [to]: arr } };
          }
          const undo: UndoSnapshot = {
            type: 'move',
            message: `Moved to ${to === 'inProgress' ? 'In Progress' : to === 'done' ? 'Done' : 'Backlog'}. Undo?`,
            task: { ...task },
            prevColumnOrder: snapshotOrder(s.columnOrder),
          };
          const columnOrder = { ...s.columnOrder };
          columnOrder[from] = columnOrder[from].filter((t) => t !== id);
          const dest = [...columnOrder[to]];
          if (beforeId === null) dest.push(id);
          else {
            const bIdx = dest.indexOf(beforeId);
            dest.splice(bIdx === -1 ? dest.length : bIdx, 0, id);
          }
          columnOrder[to] = dest;
          return {
            tasks: { ...s.tasks, [id]: { ...task, column: to } },
            columnOrder, undo,
          };
        }),

        addAssignee: (name) => {
          const id = uid('asgn');
          const assignee: Assignee = { id, name: name.trim(), color: nextColor() };
          set((s) => ({ assignees: [...s.assignees, assignee] }));
          return id;
        },

        addTag: (name) => {
          const id = uid('tag');
          const tag: Tag = { id, name: name.trim(), color: nextColor() };
          set((s) => ({ tags: [...s.tags, tag] }));
          return id;
        },

        setSort: (column, mode) => set((s) => ({
          sortPref: { ...s.sortPref, [column]: mode },
        })),

        setSearch: (search) => set((s) => ({ filters: { ...s.filters, search } })),

        togglePriority: (p) => set((s) => {
          const has = s.filters.priorities.includes(p);
          const priorities = has
            ? s.filters.priorities.filter((x) => x !== p)
            : [...s.filters.priorities, p];
          return { filters: { ...s.filters, priorities } };
        }),

        toggleAssigneeFilter: (id) => set((s) => {
          const has = s.filters.assigneeIds.includes(id);
          const assigneeIds = has
            ? s.filters.assigneeIds.filter((x) => x !== id)
            : [...s.filters.assigneeIds, id];
          return { filters: { ...s.filters, assigneeIds } };
        }),

        toggleTagFilter: (id) => set((s) => {
          const has = s.filters.tagIds.includes(id);
          const tagIds = has
            ? s.filters.tagIds.filter((x) => x !== id)
            : [...s.filters.tagIds, id];
          return { filters: { ...s.filters, tagIds } };
        }),

        clearFilters: () => set({ filters: emptyFilters() }),

        performUndo: () => set((s) => {
          const u = s.undo;
          if (!u) return s;
          const tasks = { ...s.tasks, [u.task.id]: { ...u.task } };
          return { tasks, columnOrder: snapshotOrder(u.prevColumnOrder), undo: null };
        }),

        dismissUndo: () => set({ undo: null }),
      };
    },
    {
      name: 'sprintdesk-board',
      partialize: (s) => ({
        tasks: s.tasks,
        columnOrder: s.columnOrder,
        assignees: s.assignees,
        tags: s.tags,
        sortPref: s.sortPref,
      }),
    }
  )
);

// selectors / helpers
export function activeFilterCount(f: Filters): number {
  let n = 0;
  if (f.search.trim()) n++;
  if (f.priorities.length !== 3) n++;
  if (f.assigneeIds.length) n++;
  if (f.tagIds.length) n++;
  return n;
}

const PRIORITY_RANK: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 };

export function sortColumnTasks(tasks: Task[], mode: SortMode): Task[] {
  if (mode === 'default') return tasks;
  const copy = [...tasks];
  if (mode === 'priority') {
    copy.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
  } else if (mode === 'dueDate') {
    copy.sort((a, b) => {
      if (a.dueDate && b.dueDate) return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
      return 0;
    });
  }
  return copy;
}

export function matchesFilters(task: Task, f: Filters): boolean {
  if (f.search.trim() && !task.title.toLowerCase().includes(f.search.trim().toLowerCase())) return false;
  if (!f.priorities.includes(task.priority)) return false;
  if (f.assigneeIds.length && (!task.assigneeId || !f.assigneeIds.includes(task.assigneeId))) return false;
  if (f.tagIds.length && (!task.tagId || !f.tagIds.includes(task.tagId))) return false;
  return true;
}

export function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dueDate < today;
}
