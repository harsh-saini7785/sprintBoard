import { useEffect, useState } from 'react';
import {
  Box, TextField, InputAdornment, Button, Popover, ToggleButton,
  ToggleButtonGroup, Checkbox, FormControlLabel,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import type { Priority } from '../../types';
import { useBoard, activeFilterCount } from '../../store';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { initials } from '../../seed';
import { styles } from './styles';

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
    <Box sx={styles.topBarContainer}>
      <TextField
        value={localSearch}
        onChange={(e) => setLocalSearch(e.target.value)}
        placeholder="Search tasks…"
        size="small"
        sx={styles.searchField}
        slotProps={{ input: {
          sx: styles.searchInput,
          startAdornment: (
            <InputAdornment position="start"><SearchIcon sx={styles.searchIcon} /></InputAdornment>
          ),
        } }}
      />

      <Button
        variant="outlined"
        color="inherit"
        startIcon={<FilterListIcon />}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={styles.filterBtn}
      >
        Filters
      </Button>

      <Button
        onClick={() => { clearFilters(); setLocalSearch(''); }}
        disabled={count === 0}
        color="primary"
        sx={styles.clearBtn}
      >
        Clear{count > 0 ? ` (${count})` : ''}
      </Button>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: styles.popoverPaper } }}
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
              <ToggleButton key={p} value={p} sx={styles.toggleBtn}>
                {p}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </FilterGroup>

        <FilterGroup label="Assignee">
          <Box sx={styles.assigneeList}>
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
                  <Box sx={styles.assigneeLabelBox}>
                    <Box sx={styles.avatarBox(a.color)}>{initials(a.name)}</Box>
                    <Box sx={styles.assigneeName}>{a.name}</Box>
                  </Box>
                }
              />
            ))}
          </Box>
        </FilterGroup>

        <FilterGroup label="Tag">
          <Box sx={styles.tagList}>
            {tags.map((t) => {
              const on = filters.tagIds.includes(t.id);
              return (
                <Box
                  key={t.id}
                  onClick={() => toggleTagFilter(t.id)}
                  sx={styles.tagBox(on, t.color)}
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
    <Box sx={styles.filterGroupContainer}>
      <Box sx={styles.filterGroupLabel}>
        {label}
      </Box>
      {children}
    </Box>
  );
}
