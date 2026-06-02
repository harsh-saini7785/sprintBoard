import { Box } from '@mui/material';
import type { Priority } from '../../types';
import { isOverdue } from '../../store';
import { initials } from '../../seed';
import { styles } from './styles';

const PRIORITY_COLOR: Record<Priority, string> = {
  Low: '#2BA37A',
  Medium: '#C9962B',
  High: '#D14A3D',
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const color = PRIORITY_COLOR[priority];
  return (
    <Box sx={styles.priorityBadgeBox(color)}>
      <Box sx={styles.priorityDot(color)} />
      {priority}
    </Box>
  );
}

export function TagChip({ name, color }: { name: string; color: string }) {
  return (
    <Box sx={styles.tagChipBox(color)}>
      {name}
    </Box>
  );
}

export function AvatarInitials({ name, color, size = 26 }: { name: string; color: string; size?: number }) {
  return (
    <Box sx={styles.avatarInitialsBox(size, color)}>
      {initials(name)}
    </Box>
  );
}

export function DueDate({ date }: { date: string | null }) {
  if (!date) return null;
  const overdue = isOverdue(date);
  const d = new Date(date + 'T00:00:00');
  const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return (
    <Box sx={styles.dueDateBox(overdue)}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
        <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" />
      </svg>
      {label}
    </Box>
  );
}
