import { useEffect, useRef, useState } from 'react';
import { Box, Paper } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import type { Task } from '../types';
import { useBoard } from '../store';
import { PriorityBadge, TagChip, AvatarInitials, DueDate } from './badges';

interface TaskCardProps {
  task: Task;
  onOpen: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  dragging: boolean;
}

export function TaskCard({ task, onOpen, onDragStart, onDragEnd, dragging }: TaskCardProps) {
  const tags = useBoard((s) => s.tags);
  const assignees = useBoard((s) => s.assignees);
  const updateTask = useBoard((s) => s.updateTask);
  const deleteTask = useBoard((s) => s.deleteTask);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [confirming, setConfirming] = useState(false);
  const [hover, setHover] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const tag = tags.find((t) => t.id === task.tagId) || null;
  const assignee = assignees.find((a) => a.id === task.assigneeId) || null;

  useEffect(() => { setDraft(task.title); }, [task.title]);
  useEffect(() => { if (editing) inputRef.current?.select(); }, [editing]);

  const saveTitle = () => {
    const v = draft.trim();
    if (v) updateTask(task.id, { title: v });
    else setDraft(task.title);
    setEditing(false);
  };

  return (
    <Paper
      elevation={0}
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', task.id);
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
      onClick={() => { if (!editing && !confirming) onOpen(task.id); }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      sx={{
        position: 'relative', p: 1.25, mb: 1, cursor: 'pointer',
        border: '1px solid', borderColor: 'divider', borderRadius: 2,
        bgcolor: 'background.paper',
        opacity: dragging ? 0.4 : 1,
        boxShadow: hover ? '0 4px 14px rgba(31,36,33,0.10)' : '0 1px 2px rgba(31,36,33,0.04)',
        transform: hover ? 'translateY(-1px)' : 'none',
        transition: 'box-shadow .15s, transform .15s',
      }}
    >
      {/* Title row */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mb: 0.75 }}>
        {editing ? (
          <Box
            component="input"
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onBlur={saveTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); saveTitle(); }
              if (e.key === 'Escape') { e.preventDefault(); setDraft(task.title); setEditing(false); }
            }}
            sx={{
              flex: 1, font: 'inherit', fontFamily: '"Fraunces", serif', fontWeight: 600,
              fontSize: 15, border: '1px solid', borderColor: 'primary.main', borderRadius: 1,
              px: 0.5, py: 0.25, outline: 'none', bgcolor: 'background.default',
            }}
          />
        ) : (
          <Box
            onDoubleClick={(e) => { e.stopPropagation(); setEditing(true); }}
            sx={{ flex: 1, fontFamily: '"Fraunces", serif', fontWeight: 600, fontSize: 15, lineHeight: 1.25 }}
          >
            {task.title}
          </Box>
        )}

        {hover && !editing && !confirming && (
          <Box
            onClick={(e) => { e.stopPropagation(); setConfirming(true); }}
            sx={{ display: 'grid', placeItems: 'center', p: 0.25, color: 'text.secondary',
              '&:hover': { color: 'error.main' } }}
          >
            <DeleteOutlineIcon sx={{ fontSize: 18 }} />
          </Box>
        )}
      </Box>

      {/* Meta row */}
      {!confirming && (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
          <PriorityBadge priority={task.priority} />
          {tag && <TagChip name={tag.name} color={tag.color} />}
          {task.dueDate && <DueDate date={task.dueDate} />}
          <Box sx={{ flex: 1 }} />
          {assignee && <AvatarInitials name={assignee.name} color={assignee.color} />}
        </Box>
      )}

      {/* Inline delete confirmation */}
      {confirming && (
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{ display: 'flex', alignItems: 'center', gap: 1, fontFamily: '"Spline Sans", sans-serif', fontSize: 13 }}
        >
          <Box>Delete this task?</Box>
          <Box sx={{ flex: 1 }} />
          <Box
            onClick={() => deleteTask(task.id)}
            sx={{ color: 'error.main', fontWeight: 700, cursor: 'pointer' }}
          >
            Yes
          </Box>
          <Box
            onClick={() => setConfirming(false)}
            sx={{ color: 'text.secondary', fontWeight: 600, cursor: 'pointer' }}
          >
            Cancel
          </Box>
        </Box>
      )}
    </Paper>
  );
}
