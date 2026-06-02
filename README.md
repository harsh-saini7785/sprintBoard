# SprintDesk

A single-page Kanban board. React 18 + Vite + TypeScript + Zustand + MUI (v9).

## Run
```bash
npm install
npm run dev
```
Open the printed localhost URL.

## Notes
- Drag & drop: native HTML5 API only (no dnd library).
- Debounce: hand-written hook (`src/hooks/useDebouncedValue.ts`).
- Combobox: one shared from-scratch component for both assignee & tag.
- Persistence: Zustand `persist` middleware → localStorage (tasks, manual order,
  pools, per-column sort). Filters/search reset on reload by design.
- Clear localStorage key `sprintdesk-board` to reload seed data.
# sprintBoard
