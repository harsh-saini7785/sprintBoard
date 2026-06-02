import { useEffect, useMemo, useState } from 'react';
import {
  Box, Drawer, IconButton, Select, MenuItem, TextField, ToggleButtonGroup,
  ToggleButton, Dialog, DialogTitle, DialogActions, Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { Task, ColumnId, Priority } from '../types';
import { COLUMN_META, COLUMN_TITLE } from '../types';
import { useBoard } from '../store';
import { Combobox } from './Combobox';

interface PanelProps {
  taskId: string | null;
  onClose: () => void;
}

interface DraftState {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  tagId: string | null;
  assigneeId: string | null;
}

export function TaskDetailPanel({ taskId, onClose }: PanelProps) {
  const task = useBoard((s) => (taskId ? s.tasks[taskId] : undefined));
  const assignees = useBoard((s) => s.assignees);
  const tags = useBoard((s) => s.tags);
  const updateTask = useBoard((s) => s.updateTask);
  const moveTask = useBoard((s) => s.moveTask);
  const addAssignee = useBoard((s) => s.addAssignee);
  const addTag = useBoard((s) => s.addTag);

  const [draft, setDraft] = useState<DraftState | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  // hydrate draft when task changes
  useEffect(() => {
    if (task) {
      setDraft({
        title: task.title, description: task.description, priority: task.priority,
        dueDate: task.dueDate, tagId: task.tagId, assigneeId: task.assigneeId,
      });
    } else {
      setDraft(null);
    }
  }, [taskId]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => {
    if (!task || !draft) return false;
    return (
      draft.title !== task.title ||
      draft.description !== task.description ||
      draft.priority !== task.priority ||
      draft.dueDate !== task.dueDate ||
      draft.tagId !== task.tagId ||
      draft.assigneeId !== task.assigneeId
    );
  }, [task, draft]);

  const commit = (patch: Partial<DraftState>) => {
    if (!task) return;
    // For combobox/select/priority/date we save immediately (live edit),
    // but title/description save on the draft and persist on field commit.
    setDraft((d) => (d ? { ...d, ...patch } : d));
  };

  // Persist a field to the store immediately
  const persist = (patch: Partial<Task>) => {
    if (!task) return;
    updateTask(task.id, patch);
  };

  const attemptClose = () => {
    if (dirty) setConfirmDiscard(true);
    else onClose();
  };

  const open = Boolean(taskId && task);
  const otherColumns = COLUMN_META.filter((c) => c.id !== task?.column);

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={attemptClose}
        ModalProps={{ keepMounted: false }}
        slotProps={{ paper: {
          sx: { width: { xs: '100%', sm: 420 }, bgcolor: 'background.default', p: 0 },
          // Escape handling: if a text field is focused, blur only.
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Escape') {
              const el = document.activeElement as HTMLElement | null;
              const isField = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
              if (isField) {
                e.stopPropagation();
                e.preventDefault();
                el!.blur();
              } else {
                e.preventDefault();
                attemptClose();
              }
            }
          },
        } }}
      >
        {task && draft && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Header */}
            <Box sx={{
              display: 'flex', alignItems: 'center', px: 2.5, py: 2,
              borderBottom: '1px solid', borderColor: 'divider',
            }}>
              <Box sx={{ fontFamily: '"Spline Sans", sans-serif', fontSize: 12, fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase', color: 'primary.main' }}>
                {COLUMN_TITLE[task.column]}
              </Box>
              <Box sx={{ flex: 1 }} />
              <IconButton onClick={attemptClose} size="small"><CloseIcon /></IconButton>
            </Box>

            <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Title */}
              <TextField
                value={draft.title}
                onChange={(e) => commit({ title: e.target.value })}
                onBlur={() => { if (draft.title.trim()) persist({ title: draft.title.trim() }); else commit({ title: task.title }); }}
                variant="standard"
                placeholder="Task title"
                slotProps={{ input: { sx: { fontFamily: '"Fraunces", serif', fontSize: 22, fontWeight: 600 } } }}
              />

              {/* Priority */}
              <Field label="Priority">
                <ToggleButtonGroup
                  exclusive
                  value={draft.priority}
                  onChange={(_, v) => { if (v) { commit({ priority: v }); persist({ priority: v }); } }}
                  size="small"
                >
                  {(['Low', 'Medium', 'High'] as Priority[]).map((p) => (
                    <ToggleButton key={p} value={p} sx={{ fontFamily: '"Spline Sans", sans-serif', px: 2 }}>
                      {p}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Field>

              {/* Due date */}
              <Field label="Due date">
                <TextField
                  type="date"
                  value={draft.dueDate ?? ''}
                  onChange={(e) => {
                    const v = e.target.value || null;
                    commit({ dueDate: v }); persist({ dueDate: v });
                  }}
                  size="small"
                  slotProps={{ input: { sx: { fontFamily: '"Spline Sans", sans-serif' } } }}
                />
              </Field>

              {/* Tag */}
              <Combobox
                label="Tag"
                items={tags}
                selectedId={draft.tagId}
                placeholder="Add a tag…"
                renderAsChip
                onSelect={(id) => { commit({ tagId: id }); persist({ tagId: id }); }}
                onClear={() => { commit({ tagId: null }); persist({ tagId: null }); }}
                onCreate={(name) => addTag(name)}
              />

              {/* Assignee */}
              <Combobox
                label="Assignee"
                items={assignees}
                selectedId={draft.assigneeId}
                placeholder="Assign someone…"
                onSelect={(id) => { commit({ assigneeId: id }); persist({ assigneeId: id }); }}
                onClear={() => { commit({ assigneeId: null }); persist({ assigneeId: null }); }}
                onCreate={(name) => addAssignee(name)}
              />

              {/* Description */}
              <Field label="Description">
                <TextField
                  value={draft.description}
                  onChange={(e) => commit({ description: e.target.value })}
                  onBlur={() => persist({ description: draft.description })}
                  multiline minRows={4}
                  fullWidth
                  placeholder="Add a description…"
                  slotProps={{ input: { sx: { fontFamily: '"Spline Sans", sans-serif', fontSize: 14 } } }}
                />
              </Field>

              {/* Move to */}
              <Field label="Move to">
                <Select
                  value=""
                  displayEmpty
                  size="small"
                  onChange={(e) => {
                    const to = e.target.value as ColumnId;
                    if (to) moveTask(task.id, to);
                  }}
                  sx={{ fontFamily: '"Spline Sans", sans-serif', minWidth: 180 }}
                >
                  <MenuItem value="" disabled sx={{ fontSize: 14 }}>Choose column…</MenuItem>
                  {otherColumns.map((c) => (
                    <MenuItem key={c.id} value={c.id} sx={{ fontSize: 14 }}>{c.title}</MenuItem>
                  ))}
                </Select>
              </Field>
            </Box>
          </Box>
        )}
      </Drawer>

      <Dialog open={confirmDiscard} onClose={() => setConfirmDiscard(false)}>
        <DialogTitle sx={{ fontFamily: '"Fraunces", serif', fontSize: 18 }}>
          You have unsaved changes. Discard them?
        </DialogTitle>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmDiscard(false)} color="inherit">Keep editing</Button>
          <Button
            onClick={() => { setConfirmDiscard(false); onClose(); }}
            variant="contained" color="error"
          >
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Box sx={{
        fontFamily: '"Spline Sans", sans-serif', fontSize: 12, fontWeight: 600,
        color: 'text.secondary', mb: 0.75, letterSpacing: '0.04em', textTransform: 'uppercase',
      }}>
        {label}
      </Box>
      {children}
    </Box>
  );
}
