import type { Assignee, Tag, Task, ColumnId } from './types';

export const AVATAR_COLORS = [
  '#E0533D', '#3D7AE0', '#2BA37A', '#C9962B', '#8B4FC9',
  '#D14A8E', '#4AB3C9', '#6B8E23', '#C96A3D', '#5A6ACF',
];

let colorCursor = 0;
export function nextColor(): string {
  const c = AVATAR_COLORS[colorCursor % AVATAR_COLORS.length];
  colorCursor++;
  return c;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const DEFAULT_ASSIGNEES: Assignee[] = [
  { id: 'a_dana', name: 'Dana Reyes', color: AVATAR_COLORS[0] },
  { id: 'a_kit', name: 'Kit Moreau', color: AVATAR_COLORS[1] },
  { id: 'a_sasha', name: 'Sasha Lindt', color: AVATAR_COLORS[2] },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: 't_bug', name: 'Bug', color: '#E0533D' },
  { id: 't_feature', name: 'Feature', color: '#2BA37A' },
  { id: 't_design', name: 'Design', color: '#8B4FC9' },
  { id: 't_docs', name: 'Docs', color: '#3D7AE0' },
];

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export function seedTasks(): Task[] {
  const t = (
    id: string, title: string, column: ColumnId,
    priority: Task['priority'], due: string | null,
    tagId: string | null, assigneeId: string | null,
    description = ''
  ): Task => ({ id, title, description, priority, dueDate: due, tagId, assigneeId, column });

  return [
    t('s1', 'Fix login redirect loop', 'backlog', 'High', daysFromNow(-2), 't_bug', 'a_dana', 'Users get stuck redirecting after SSO.'),
    t('s2', 'Design empty states', 'backlog', 'Medium', daysFromNow(5), 't_design', 'a_sasha'),
    t('s3', 'Write API docs for v2', 'backlog', 'Low', daysFromNow(12), 't_docs', 'a_kit'),
    t('s4', 'Dark mode toggle', 'backlog', 'Medium', null, 't_feature', null),
    t('s5', 'Refactor board store', 'inProgress', 'High', daysFromNow(1), 't_feature', 'a_dana', 'Split slices, add persistence.'),
    t('s6', 'Avatar color generator', 'inProgress', 'Low', daysFromNow(3), 't_design', 'a_sasha'),
    t('s7', 'Onboarding checklist', 'inProgress', 'Medium', daysFromNow(-1), 't_feature', 'a_kit'),
    t('s8', 'Set up CI pipeline', 'done', 'Medium', daysFromNow(-5), 't_docs', 'a_dana'),
    t('s9', 'Initial wireframes', 'done', 'Low', daysFromNow(-8), 't_design', 'a_sasha'),
    t('s10', 'Choose state library', 'done', 'High', daysFromNow(-10), 't_feature', 'a_kit', 'Picked Zustand.'),
  ];
}

export function seedColumnOrder(tasks: Task[]): Record<ColumnId, string[]> {
  const order: Record<ColumnId, string[]> = { backlog: [], inProgress: [], done: [] };
  for (const task of tasks) order[task.column].push(task.id);
  return order;
}
