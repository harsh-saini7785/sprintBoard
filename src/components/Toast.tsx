import { useEffect, useRef, useState } from 'react';
import { Box, Paper, Button } from '@mui/material';
import { useBoard } from '../store';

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
    <Box sx={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 2000 }}>
      <Paper
        elevation={8}
        sx={{
          minWidth: 320, overflow: 'hidden', borderRadius: 2,
          bgcolor: 'secondary.main', color: '#FBF8F1',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.25 }}>
          <Box sx={{ fontFamily: '"Spline Sans", sans-serif', fontSize: 14, flex: 1 }}>
            {undo.message}
          </Box>
          <Button
            onClick={performUndo}
            size="small"
            sx={{ color: '#FF9472', fontWeight: 700, minWidth: 0 }}
          >
            Undo
          </Button>
        </Box>
        <Box sx={{ height: 3, bgcolor: 'rgba(255,255,255,0.12)' }}>
          <Box sx={{ height: '100%', width: `${progress}%`, bgcolor: 'primary.main' }} />
        </Box>
      </Paper>
    </Box>
  );
}
