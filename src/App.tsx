import { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { COLUMN_META } from './types';
import type { ColumnId, Task } from './types';
import { useBoard, matchesFilters, sortColumnTasks, activeFilterCount } from './store';
import { TopBar } from './components/TopBar/TopBar';
import { Column } from './components/Column/Column';
import { TaskDetailPanel } from './components/TaskDetailPanel/TaskDetailPanel';
import { Toast } from './components/Toast/Toast';
import { useDragState } from './hooks/useDragState';

export default function App() {
  const tasks = useBoard((s) => s.tasks);
  const columnOrder = useBoard((s) => s.columnOrder);
  const sortPref = useBoard((s) => s.sortPref);
  const filters = useBoard((s) => s.filters);
  const clearFilters = useBoard((s) => s.clearFilters);

  const [openId, setOpenId] = useState<string | null>(null);
  const drag = useDragState();

  const columnData = useMemo(() => {
    const result: Record<ColumnId, { display: Task[]; total: number }> =
      { backlog: { display: [], total: 0 }, inProgress: { display: [], total: 0 }, done: { display: [], total: 0 } };
    for (const { id } of COLUMN_META) {
      const ordered = columnOrder[id].map((tid) => tasks[tid]).filter(Boolean) as Task[];
      result[id].total = ordered.length;
      const sorted = sortColumnTasks(ordered, sortPref[id]);
      result[id].display = sorted.filter((t) => matchesFilters(t, filters));
    }
    return result;
  }, [tasks, columnOrder, sortPref, filters]);

  const totalMatches =
    columnData.backlog.display.length +
    columnData.inProgress.display.length +
    columnData.done.display.length;

  const hasFilters = activeFilterCount(filters) > 0;
  const noMatches = hasFilters && totalMatches === 0;

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Box sx={{ px: { xs: 2, md: 4 }, pt: { xs: 2, md: 3 }, pb: 0.5, display: 'flex', alignItems: { xs: 'center', sm: 'baseline' }, flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ fontFamily: '"Fraunces", serif', fontWeight: 600, fontSize: { xs: 24, md: 30 }, letterSpacing: '-0.02em' }}>
          SprintDesk
        </Box>
        <Box sx={{
          fontFamily: '"Spline Sans", sans-serif', fontSize: { xs: 12, md: 13 }, color: 'text.secondary',
          borderLeft: { xs: 'none', sm: '2px solid' }, borderColor: 'primary.main', pl: { xs: 0, sm: 1.5 },
        }}>
          a quiet place to ship work
        </Box>
      </Box>

      <TopBar />

      {noMatches ? (
        <Box sx={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 1, color: 'text.secondary',
        }}>
          <Box sx={{ fontFamily: '"Fraunces", serif', fontSize: 20 }}>No tasks match your filters.</Box>
          <Box
            onClick={clearFilters}
            sx={{
              fontFamily: '"Spline Sans", sans-serif', color: 'primary.main', cursor: 'pointer',
              fontWeight: 600, textDecoration: 'underline'
            }}
          >
            Clear filters
          </Box>
        </Box>
      ) : (
        <Box sx={{
          flex: 1, display: 'flex', gap: { xs: 3, md: 2 }, px: { xs: 2, md: 4 }, pb: 3, pt: 1,
          overflowX: { xs: 'hidden', md: 'auto' }, overflowY: { xs: 'auto', md: 'hidden' },
          flexDirection: { xs: 'column', md: 'row' }, minHeight: 0,
        }}>
          {COLUMN_META.map(({ id, title }) => (
            <Column
              key={id}
              columnId={id}
              title={title}
              tasks={columnData[id].display}
              totalCount={columnData[id].total}
              onOpen={setOpenId}
              drag={drag}
            />
          ))}
        </Box>
      )}

      <TaskDetailPanel taskId={openId} onClose={() => setOpenId(null)} />
      <Toast />
    </Box>
  );
}
