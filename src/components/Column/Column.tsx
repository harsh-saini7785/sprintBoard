import { useState } from 'react';
import { Box, Paper, Select, MenuItem, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { ColumnId, Task, SortMode } from '../../types';
import { useBoard } from '../../store';
import { TaskCard } from '../TaskCard/TaskCard';
import type { DragState } from '../../hooks/useDragState';
import { styles } from './styles';

interface ColumnProps {
  columnId: ColumnId;
  title: string;
  tasks: Task[];
  totalCount: number;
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
      sx={styles.columnPaper}
    >
      {/* Header */}
      <Box sx={styles.headerBox}>
        <Box sx={styles.headerTitle}>{title}</Box>
        <Box sx={styles.badgeBox}>
          {totalCount}
        </Box>
        <Box sx={styles.headerSpacer} />
        <Select
          value={sortPref}
          onChange={(e) => setSort(columnId, e.target.value as SortMode)}
          size="small"
          variant="standard"
          disableUnderline
          sx={styles.sortSelect}
        >
          <MenuItem value="default" sx={styles.menuItem}>Manual</MenuItem>
          <MenuItem value="priority" sx={styles.menuItem}>Priority</MenuItem>
          <MenuItem value="dueDate" sx={styles.menuItem}>Due date</MenuItem>
        </Select>
      </Box>

      {/* Task list / drop area */}
      <Box sx={styles.taskListContainer}>
        {tasks.length === 0 && !draggingId && (
          <Box sx={styles.emptyState}>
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
          sx={styles.dropZoneEnd(draggingId)}
        >
          <DropLine show={!!showPlaceholderEnd} />
        </Box>
      </Box>

      <Button
        startIcon={<AddIcon />}
        onClick={() => { const id = addTask(columnId); onOpen(id); }}
        sx={styles.addTaskBtn}
      >
        Add Task
      </Button>
    </Paper>
  );
}

function DropLine({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <Box sx={styles.dropLineBox} />
  );
}
