import { Box } from '@mui/material';
import type { Priority } from '../types';
import { isOverdue } from '../store';
import { initials } from '../seed';

const PRIORITY_COLOR: Record<Priority, string> = {
  Low: '#2BA37A',
  Medium: '#C9962B',
  High: '#D14A3D',
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const color = PRIORITY_COLOR[priority];
  return (
    <Box sx={{
      display: 'inline-flex', alignItems: 'center', gap: 0.5,
      px: 0.85, py: 0.2, borderRadius: 1, fontSize: 11.5, fontWeight: 700,
      fontFamily: '"Spline Sans", sans-serif', color,
      bgcolor: `${color}1A`, letterSpacing: '0.02em',
    }}>
      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: color }} />
      {priority}
    </Box>
  );
}

export function TagChip({ name, color }: { name: string; color: string }) {
  return (
    <Box sx={{
      display: 'inline-flex', alignItems: 'center', px: 0.85, py: 0.2,
      borderRadius: 1, fontSize: 11.5, fontWeight: 600, color: '#fff',
      bgcolor: color, fontFamily: '"Spline Sans", sans-serif',
    }}>
      {name}
    </Box>
  );
}

export function AvatarInitials({ name, color, size = 26 }: { name: string; color: string; size?: number }) {
  return (
    <Box sx={{
      width: size, height: size, borderRadius: '50%', bgcolor: color, color: '#fff',
      display: 'grid', placeItems: 'center', fontSize: size * 0.4, fontWeight: 700,
      fontFamily: '"Spline Sans", sans-serif', flexShrink: 0,
    }}>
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
    <Box sx={{
      display: 'inline-flex', alignItems: 'center', gap: 0.4,
      fontSize: 11.5, fontWeight: 600, fontFamily: '"Spline Sans", sans-serif',
      color: overdue ? '#D14A3D' : 'text.secondary',
    }}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
        <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" />
      </svg>
      {label}
    </Box>
  );
}
