import { useEffect, useRef, useState } from 'react';
import { Box, Paper, Button } from '@mui/material';
import { useBoard } from '../../store';
import { styles } from './styles';

const DURATION = 5000;

export function Toast() {
  const undo = useBoard((s) => s.undo);
  const performUndo = useBoard((s) => s.performUndo);
  const dismissUndo = useBoard((s) => s.dismissUndo);

  const [progress, setProgress] = useState(100);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  // key changes whenever a new undo snapshot replaces the old one
  const key = undo ? `${undo.type}-${undo.task.id}-${undo.message}` : null;

  useEffect(() => {
    if (!undo) return;
    startRef.current = performance.now();
    setProgress(100);

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.max(0, 100 - (elapsed / DURATION) * 100);
      setProgress(pct);
      if (elapsed >= DURATION) {
        dismissUndo();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!undo) return null;

  return (
    <Box sx={styles.toastContainer}>
      <Paper
        elevation={8}
        sx={styles.toastPaper}
      >
        <Box sx={styles.contentBox}>
          <Box sx={styles.messageText}>
            {undo.message}
          </Box>
          <Button
            onClick={performUndo}
            size="small"
            sx={styles.undoBtn}
          >
            Undo
          </Button>
        </Box>
        <Box sx={styles.progressBarContainer}>
          <Box sx={styles.progressBar(progress)} />
        </Box>
      </Paper>
    </Box>
  );
}
