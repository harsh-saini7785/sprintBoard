import { useState, useCallback } from 'react';

export interface DragState {
  draggingId: string | null;
  start: (id: string) => void;
  end: () => void;
}

export function useDragState(): DragState {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const start = useCallback((id: string) => setDraggingId(id), []);
  const end = useCallback(() => setDraggingId(null), []);
  return { draggingId, start, end };
}
