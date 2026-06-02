import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Paper, Popper, ClickAwayListener } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export interface ComboItem {
  id: string;
  name: string;
  color: string;
}

interface ComboboxProps {
  label: string;
  items: ComboItem[];          // shared pool
  selectedId: string | null;
  placeholder?: string;
  onSelect: (id: string) => void;
  onClear: () => void;         // unassign / remove from task (not from pool)
  onCreate: (name: string) => string; // returns new id
  renderAsChip?: boolean;      // tag style vs avatar style
}

export function Combobox({
  label, items, selectedId, placeholder = 'Search…',
  onSelect, onClear, onCreate, renderAsChip,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selected = items.find((i) => i.id === selectedId) || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const exactMatch = items.some((i) => i.name.toLowerCase() === query.trim().toLowerCase());
  const showCreate = query.trim().length > 0 && !exactMatch;

  // option list: filtered items first, then (always last) the Create row
  const optionCount = filtered.length + (showCreate ? 1 : 0);

  useEffect(() => { setHighlight(0); }, [query, open]);

  const commit = (index: number) => {
    if (showCreate && index === filtered.length) {
      const id = onCreate(query.trim());
      onSelect(id);
    } else {
      const item = filtered[index];
      if (item) onSelect(item.id);
    }
    setQuery('');
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, Math.max(optionCount - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && optionCount > 0) commit(highlight);
    } else if (e.key === 'Escape') {
      // close without selecting; do NOT bubble (panel must stay open)
      if (open) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        setQuery('');
      }
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          fontFamily: '"Spline Sans", sans-serif', fontSize: 12, fontWeight: 600,
          color: 'text.secondary', mb: 0.75, letterSpacing: '0.04em', textTransform: 'uppercase',
        }}
      >
        {label}
      </Box>

      <ClickAwayListener onClickAway={() => { setOpen(false); setQuery(''); }}>
        <Box>
          <Box
            ref={anchorRef}
            onClick={() => { setOpen(true); inputRef.current?.focus(); }}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1, minHeight: 42,
              px: 1.25, py: 0.5, border: '1.5px solid', borderColor: open ? 'primary.main' : 'divider',
              borderRadius: 2, bgcolor: 'background.paper', cursor: 'text',
              transition: 'border-color .15s',
            }}
          >
            {selected && (
              renderAsChip ? (
                <Box sx={{
                  display: 'inline-flex', alignItems: 'center', gap: 0.5,
                  bgcolor: selected.color, color: '#fff', borderRadius: 1,
                  px: 0.9, py: 0.25, fontSize: 12.5, fontWeight: 600,
                  fontFamily: '"Spline Sans", sans-serif',
                }}>
                  {selected.name}
                  <CloseIcon
                    sx={{ fontSize: 14, cursor: 'pointer', opacity: 0.85, '&:hover': { opacity: 1 } }}
                    onClick={(e) => { e.stopPropagation(); onClear(); }}
                  />
                </Box>
              ) : (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{
                    width: 24, height: 24, borderRadius: '50%', bgcolor: selected.color,
                    color: '#fff', display: 'grid', placeItems: 'center', fontSize: 11,
                    fontWeight: 700, fontFamily: '"Spline Sans", sans-serif',
                  }}>
                    {initials(selected.name)}
                  </Box>
                  <Box sx={{ fontFamily: '"Spline Sans", sans-serif', fontSize: 14 }}>{selected.name}</Box>
                  <CloseIcon
                    sx={{ fontSize: 16, cursor: 'pointer', color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
                    onClick={(e) => { e.stopPropagation(); onClear(); }}
                  />
                </Box>
              )
            )}
            <Box
              component="input"
              ref={inputRef}
              value={query}
              placeholder={selected ? '' : placeholder}
              onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKeyDown}
              sx={{
                flex: 1, minWidth: 40, border: 'none', outline: 'none', bgcolor: 'transparent',
                fontFamily: '"Spline Sans", sans-serif', fontSize: 14, color: 'text.primary',
              }}
            />
          </Box>

          <Popper
            open={open}
            anchorEl={anchorRef.current}
            placement="bottom-start"
            style={{ zIndex: 1500, width: anchorRef.current?.clientWidth }}
          >
            <Paper
              elevation={6}
              sx={{ mt: 0.5, py: 0.5, maxHeight: 240, overflowY: 'auto', border: '1px solid', borderColor: 'divider' }}
            >
              {filtered.length === 0 && !showCreate && (
                <Box sx={{ px: 1.5, py: 1, color: 'text.secondary', fontSize: 13, fontFamily: '"Spline Sans", sans-serif' }}>
                  No matches
                </Box>
              )}
              {filtered.map((item, idx) => (
                <Option
                  key={item.id}
                  active={idx === highlight}
                  color={item.color}
                  asChip={renderAsChip}
                  onMouseEnter={() => setHighlight(idx)}
                  onMouseDown={(e) => { e.preventDefault(); commit(idx); }}
                >
                  {item.name}
                </Option>
              ))}
              {showCreate && (
                <Option
                  active={highlight === filtered.length}
                  color="#C2451E"
                  create
                  onMouseEnter={() => setHighlight(filtered.length)}
                  onMouseDown={(e) => { e.preventDefault(); commit(filtered.length); }}
                >
                  Create '{query.trim()}'
                </Option>
              )}
            </Paper>
          </Popper>
        </Box>
      </ClickAwayListener>
    </Box>
  );
}

function Option({
  children, active, color, asChip, create, onMouseEnter, onMouseDown,
}: {
  children: React.ReactNode; active: boolean; color: string;
  asChip?: boolean; create?: boolean;
  onMouseEnter: () => void; onMouseDown: (e: React.MouseEvent) => void;
}) {
  return (
    <Box
      onMouseEnter={onMouseEnter}
      onMouseDown={onMouseDown}
      sx={{
        display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.85, cursor: 'pointer',
        bgcolor: active ? 'rgba(194,69,30,0.10)' : 'transparent',
        fontFamily: '"Spline Sans", sans-serif', fontSize: 14,
      }}
    >
      {!create && (
        <Box sx={{
          width: 12, height: 12, borderRadius: asChip ? 0.5 : '50%', bgcolor: color, flexShrink: 0,
        }} />
      )}
      <Box sx={{ color: create ? 'primary.main' : 'text.primary', fontWeight: create ? 600 : 400 }}>
        {children}
      </Box>
    </Box>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
