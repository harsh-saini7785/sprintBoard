export const styles = {
  drawerPaper: { width: { xs: '100%', sm: 420 }, bgcolor: 'background.default', p: 0 },
  panelContainer: { display: 'flex', flexDirection: 'column', height: '100%' },
  headerBox: {
    display: 'flex', alignItems: 'center', px: 2.5, py: 2,
    borderBottom: '1px solid', borderColor: 'divider',
  },
  headerTitle: {
    fontFamily: '"Spline Sans", sans-serif', fontSize: 12, fontWeight: 700,
    letterSpacing: '0.08em', textTransform: 'uppercase', color: 'primary.main'
  },
  headerSpacer: { flex: 1 },
  contentBox: { flex: 1, overflowY: 'auto', px: 2.5, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 },
  titleInput: { fontFamily: '"Fraunces", serif', fontSize: 22, fontWeight: 600 },
  priorityToggleBtn: { fontFamily: '"Spline Sans", sans-serif', px: 2 },
  dateInput: { fontFamily: '"Spline Sans", sans-serif' },
  descInput: { fontFamily: '"Spline Sans", sans-serif', fontSize: 14 },
  selectProps: { fontFamily: '"Spline Sans", sans-serif', minWidth: 180 },
  menuItem: { fontSize: 14 },
  dialogTitle: { fontFamily: '"Fraunces", serif', fontSize: 18 },
  dialogActions: { px: 3, pb: 2 },
  fieldBox: {},
  fieldLabel: {
    fontFamily: '"Spline Sans", sans-serif', fontSize: 12, fontWeight: 600,
    color: 'text.secondary', mb: 0.75, letterSpacing: '0.04em', textTransform: 'uppercase',
  }
};
