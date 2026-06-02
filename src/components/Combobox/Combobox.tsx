import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Paper, Popper, ClickAwayListener } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { styles } from './styles';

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
    <Box sx={styles.comboboxContainer}>
      <Box sx={styles.labelBox}>
        {label}
      </Box>

      <ClickAwayListener onClickAway={() => { setOpen(false); setQuery(''); }}>
        <Box>
          <Box
            ref={anchorRef}
            onClick={() => { setOpen(true); inputRef.current?.focus(); }}
            sx={styles.inputContainer(open)}
          >
            {selected && (
              renderAsChip ? (
                <Box sx={styles.chipBox(selected.color)}>
                  {selected.name}
                  <CloseIcon
                    sx={styles.chipCloseIcon}
                    onClick={(e) => { e.stopPropagation(); onClear(); }}
                  />
                </Box>
              ) : (
                <Box sx={styles.avatarContainer}>
                  <Box sx={styles.avatarBox(selected.color)}>
                    {initials(selected.name)}
                  </Box>
                  <Box sx={styles.avatarName}>{selected.name}</Box>
                  <CloseIcon
                    sx={styles.avatarCloseIcon}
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
              sx={styles.inputField}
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
              sx={styles.popperPaper}
            >
              {filtered.length === 0 && !showCreate && (
                <Box sx={styles.noMatchesBox}>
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
      sx={styles.optionBox(active)}
    >
      {!create && (
        <Box sx={styles.optionColorBox(color, asChip)} />
      )}
      <Box sx={styles.optionTextBox(create)}>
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
