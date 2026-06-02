import { useState } from 'react';
import { Box, Paper, Select, MenuItem, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { ColumnId, Task, SortMode } from '../types';
import { useBoard } from '../store';
import { TaskCard } from './TaskCard';
import type { DragState } from '../hooks/useDragState';

interface ColumnProps {
  columnId: ColumnId;
  title: string;
  tasks: Task[];          // already filtered + sorted, in display order
  totalCount: number;     // unfiltered count for badge
  onOpen: (id: string) => void;
  drag: DragState;
}

export function Column({ columnId, title, tasks, totalCount, onOpen, drag }: ColumnProps) {
  const sortPref = useBoard((s) => s.sortPref[columnId]);
  const setSort = useBoard((s) => s.setSort);
  const addTask = useBoard((s) => s.addTask);
  const moveToColumnAt = useBoard((s) => s.moveToColumnAt);
  const allTasks = useBoard((s) => s.tasks);

  const [dropBeforeId, setDropBeforeId] = useState<string | null | undefined>(undefined);
  // undefined = not hovering this column; null = drop at end; string = before that id

  const manualMode = sortPref === 'default';
  const draggingId = drag.draggingId;
  const draggingFromThis = draggingId ? allTasks[draggingId]?.column === columnId : false;

  const handleDropAt = (beforeId: string | null) => {
    if (!draggingId) return;
    moveToColumnAt(draggingId, columnId, beforeId);
    drag.end();
    setDropBeforeId(undefined);
  };

  const showPlaceholderBefore = (id: string) =>
    draggingId && dropBeforeId === id;
  const showPlaceholderEnd = draggingId && dropBeforeId === null;

  return (
    <Paper
      elevation={0}
      onDragOver={(e) => {
        if (!draggingId) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }}
      onDragLeave={(e) => {
        // only clear if leaving the column entirely
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropBeforeId(undefined);
      }}
      onDrop={(e) => {
        e.preventDefault();
        // default to end if not over a specific card
        handleDropAt(dropBeforeId === undefined ? null : dropBeforeId);
      }}
      sx={{
        display: 'flex', flexDirection: 'column', flex: { xs: 'none', md: 1 }, minWidth: { xs: '100%', md: 280 },
        bgcolor: 'rgba(31,36,33,0.025)', border: '1px solid', borderColor: 'divider',
        borderRadius: 3, p: 1.25, maxHeight: { xs: 'none', md: '100%' },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25, px: 0.5 }}>
        <Box sx={{ fontFamily: '"Fraunces", serif', fontWeight: 600, fontSize: 17 }}>{title}</Box>
        <Box sx={{
          minWidth: 22, height: 22, px: 0.75, borderRadius: 11, bgcolor: 'secondary.main', color: '#FBF8F1',
          display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700,
          fontFamily: '"Spline Sans", sans-serif',
        }}>
          {totalCount}
        </Box>
        <Box sx={{ flex: 1 }} />
        <Select
          value={sortPref}
          onChange={(e) => setSort(columnId, e.target.value as SortMode)}
          size="small"
          variant="standard"
          disableUnderline
          sx={{
            fontFamily: '"Spline Sans", sans-serif', fontSize: 12.5, color: 'text.secondary',
            '& .MuiSelect-select': { py: 0.25, pr: '20px !important' },
          }}
        >
          <MenuItem value="default" sx={{ fontSize: 13 }}>Manual</MenuItem>
          <MenuItem value="priority" sx={{ fontSize: 13 }}>Priority</MenuItem>
          <MenuItem value="dueDate" sx={{ fontSize: 13 }}>Due date</MenuItem>
        </Select>
      </Box>

      {/* Task list / drop area */}
      <Box sx={{ flex: 1, overflowY: { xs: 'visible', md: 'auto' }, minHeight: 80, px: 0.25 }}>
        {tasks.length === 0 && !draggingId && (
          <Box sx={{
            textAlign: 'center', color: 'text.secondary', fontSize: 13,
            fontFamily: '"Spline Sans", sans-serif', py: 4, px: 2, lineHeight: 1.5,
            border: '1.5px dashed', borderColor: 'divider', borderRadius: 2,
          }}>
            No tasks here. Click 'Add Task' to get started.
          </Box>
        )}

        {tasks.map((task) => (
          <Box
            key={task.id}
            onDragOver={(e) => {
              if (!draggingId || !manualMode) {
                // cross-column drop still allowed even when sorted; default to end
                if (draggingId && !manualMode && !draggingFromThis) setDropBeforeId(null);
                return;
              }
              e.preventDefault();
              setDropBeforeId(task.id);
            }}
          >
            <DropLine show={!!showPlaceholderBefore(task.id)} />
            <TaskCard
              task={task}
              onOpen={onOpen}
              dragging={draggingId === task.id}
              onDragStart={drag.start}
              onDragEnd={drag.end}
            />
          </Box>
        ))}

        {/* end drop zone */}
        <Box
          onDragOver={(e) => {
            if (!draggingId) return;
            e.preventDefault();
            setDropBeforeId(null);
          }}
          sx={{ minHeight: draggingId ? 40 : 4 }}
        >
          <DropLine show={!!showPlaceholderEnd} />
        </Box>
      </Box>

      <Button
        startIcon={<AddIcon />}
        onClick={() => { const id = addTask(columnId); onOpen(id); }}
        sx={{ mt: 1, justifyContent: 'flex-start', color: 'text.secondary',
          '&:hover': { bgcolor: 'rgba(194,69,30,0.08)', color: 'primary.main' } }}
      >
        Add Task
      </Button>
    </Paper>
  );
}

function DropLine({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <Box sx={{
      height: 3, borderRadius: 2, bgcolor: 'primary.main', mb: 1, mt: 0.25,
      boxShadow: '0 0 0 3px rgba(194,69,30,0.18)',
    }} />
  );
}
