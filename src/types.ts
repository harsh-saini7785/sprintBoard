export type ColumnId = 'backlog' | 'inProgress' | 'done';
export type Priority = 'Low' | 'Medium' | 'High';
export type SortMode = 'default' | 'priority' | 'dueDate';

export interface Assignee {
  id: string;
  name: string;
  color: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null; // ISO date string yyyy-mm-dd
  tagId: string | null;
  assigneeId: string | null;
  column: ColumnId;
}

export interface UndoSnapshot {
  type: 'delete' | 'move';
  message: string;
  // full restore data
  task: Task;
  // for delete: index within origin column order
  prevColumnOrder: Record<ColumnId, string[]>;
}

export interface Filters {
  search: string;
  priorities: Priority[];
  assigneeIds: string[];
  tagIds: string[];
}

export const COLUMN_META: { id: ColumnId; title: string }[] = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'inProgress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

export const COLUMN_TITLE: Record<ColumnId, string> = {
  backlog: 'Backlog',
  inProgress: 'In Progress',
  done: 'Done',
};
