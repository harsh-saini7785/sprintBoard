import { useEffect, useState } from 'react';
import {
  Box, TextField, InputAdornment, Button, Popover, ToggleButton,
  ToggleButtonGroup, Checkbox, FormControlLabel,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import type { Priority } from '../types';
import { useBoard, activeFilterCount } from '../store';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { initials } from '../seed';

export function TopBar() {
  const filters = useBoard((s) => s.filters);
  const setSearch = useBoard((s) => s.setSearch);
  const togglePriority = useBoard((s) => s.togglePriority);
  const toggleAssigneeFilter = useBoard((s) => s.toggleAssigneeFilter);
  const toggleTagFilter = useBoard((s) => s.toggleTagFilter);
  const clearFilters = useBoard((s) => s.clearFilters);
  const assignees = useBoard((s) => s.assignees);
  const tags = useBoard((s) => s.tags);

  const [localSearch, setLocalSearch] = useState(filters.search);
  const debounced = useDebouncedValue(localSearch, 300);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  useEffect(() => { setSearch(debounced); }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps
  // keep local in sync when cleared externally
  useEffect(() => { if (filters.search === '' && debounced !== '') setLocalSearch(''); }, [filters.search]); // eslint-disable-line react-hooks/exhaustive-deps

  const count = activeFilterCount(filters);

  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap',
      px: { xs: 2, md: 4 }, py: 2,
    }}>
      <TextField
        value={localSearch}
        onChange={(e) => setLocalSearch(e.target.value)}
        placeholder="Search tasks…"
        size="small"
        sx={{ width: { xs: '100%', sm: 280 }, bgcolor: 'background.paper', borderRadius: 2 }}
        slotProps={{ input: {
          sx: { fontFamily: '"Spline Sans", sans-serif' },
          startAdornment: (
            <InputAdornment position="start"><SearchIcon sx={{ fontSize: 19, color: 'text.secondary' }} /></InputAdornment>
          ),
        } }}
      />

      <Button
        variant="outlined"
        color="inherit"
        startIcon={<FilterListIcon />}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ borderColor: 'divider', color: 'text.primary', flex: { xs: 1, sm: 'none' } }}
      >
        Filters
      </Button>

      <Button
        onClick={() => { clearFilters(); setLocalSearch(''); }}
        disabled={count === 0}
        color="primary"
        sx={{ flex: { xs: 1, sm: 'none' } }}
      >
        Clear{count > 0 ? ` (${count})` : ''}
      </Button>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: 2.5, width: 300, mt: 1 } } }}
      >
        <FilterGroup label="Priority">
          <ToggleButtonGroup
            value={filters.priorities}
            onChange={(_, v: Priority[]) => {
              // determine which toggled
              const all: Priority[] = ['Low', 'Medium', 'High'];
              all.forEach((p) => {
                const wasOn = filters.priorities.includes(p);
                const nowOn = v.includes(p);
                if (wasOn !== nowOn) togglePriority(p);
              });
            }}
            size="small"
          >
            {(['Low', 'Medium', 'High'] as Priority[]).map((p) => (
              <ToggleButton key={p} value={p} sx={{ fontFamily: '"Spline Sans", sans-serif', px: 1.5 }}>
                {p}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </FilterGroup>

        <FilterGroup label="Assignee">
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {assignees.map((a) => (
              <FormControlLabel
                key={a.id}
                control={
                  <Checkbox
                    size="small"
                    checked={filters.assigneeIds.includes(a.id)}
                    onChange={() => toggleAssigneeFilter(a.id)}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{
                      width: 20, height: 20, borderRadius: '50%', bgcolor: a.color, color: '#fff',
                      display: 'grid', placeItems: 'center', fontSize: 9, fontWeight: 700,
                      fontFamily: '"Spline Sans", sans-serif',
                    }}>{initials(a.name)}</Box>
                    <Box sx={{ fontFamily: '"Spline Sans", sans-serif', fontSize: 14 }}>{a.name}</Box>
                  </Box>
                }
              />
            ))}
          </Box>
        </FilterGroup>

        <FilterGroup label="Tag">
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {tags.map((t) => {
              const on = filters.tagIds.includes(t.id);
              return (
                <Box
                  key={t.id}
                  onClick={() => toggleTagFilter(t.id)}
                  sx={{
                    px: 1, py: 0.4, borderRadius: 1, fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
                    fontFamily: '"Spline Sans", sans-serif',
                    bgcolor: on ? t.color : 'transparent', color: on ? '#fff' : 'text.primary',
                    border: '1.5px solid', borderColor: on ? t.color : 'divider',
                  }}
                >
                  {t.name}
                </Box>
              );
            })}
          </Box>
        </FilterGroup>
      </Popover>
    </Box>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box sx={{ mb: 2, '&:last-child': { mb: 0 } }}>
      <Box sx={{
        fontFamily: '"Spline Sans", sans-serif', fontSize: 11.5, fontWeight: 700,
        color: 'text.secondary', mb: 1, letterSpacing: '0.06em', textTransform: 'uppercase',
      }}>
        {label}
      </Box>
      {children}
    </Box>
  );
}
