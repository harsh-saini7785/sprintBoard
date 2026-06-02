import { useEffect, useRef, useState } from 'react';
import { Box, Paper } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import type { Task } from '../../types';
import { useBoard } from '../../store';
import { PriorityBadge, TagChip, AvatarInitials, DueDate } from '../badges/badges';
import { styles } from './styles';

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
      sx={styles.cardPaper(dragging, hover)}
    >
      {/* Title row */}
      <Box sx={styles.titleRow}>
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
            sx={styles.editInput}
          />
        ) : (
          <Box
            onDoubleClick={(e) => { e.stopPropagation(); setEditing(true); }}
            sx={styles.titleBox}
          >
            {task.title}
          </Box>
        )}

        {hover && !editing && !confirming && (
          <Box
            onClick={(e) => { e.stopPropagation(); setConfirming(true); }}
            sx={styles.deleteBtnBox}
          >
            <DeleteOutlineIcon sx={styles.deleteIcon} />
          </Box>
        )}
      </Box>

      {/* Meta row */}
      {!confirming && (
        <Box sx={styles.metaRow}>
          <PriorityBadge priority={task.priority} />
          {tag && <TagChip name={tag.name} color={tag.color} />}
          {task.dueDate && <DueDate date={task.dueDate} />}
          <Box sx={styles.metaSpacer} />
          {assignee && <AvatarInitials name={assignee.name} color={assignee.color} />}
        </Box>
      )}

      {/* Inline delete confirmation */}
      {confirming && (
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={styles.confirmRow}
        >
          <Box>Delete this task?</Box>
          <Box sx={styles.metaSpacer} />
          <Box
            onClick={() => deleteTask(task.id)}
            sx={styles.confirmYes}
          >
            Yes
          </Box>
          <Box
            onClick={() => setConfirming(false)}
            sx={styles.confirmCancel}
          >
            Cancel
          </Box>
        </Box>
      )}
    </Paper>
  );
}
