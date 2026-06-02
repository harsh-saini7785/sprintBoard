export const styles = {
  toastContainer: {
    position: 'fixed',
    bottom: 24,
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 2000,
  },
  toastPaper: {
    minWidth: 320,
    overflow: 'hidden',
    borderRadius: 2,
    bgcolor: 'secondary.main',
    color: '#FBF8F1',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  contentBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    px: 2,
    py: 1.25,
  },
  messageText: {
    fontFamily: '"Spline Sans", sans-serif',
    fontSize: 14,
    flex: 1,
  },
  undoBtn: {
    color: '#FF9472',
    fontWeight: 700,
    minWidth: 0,
  },
  progressBarContainer: {
    height: 3,
    bgcolor: 'rgba(255,255,255,0.12)',
  },
  progressBar: (progress: number) => ({
    height: '100%',
    width: `${progress}%`,
    bgcolor: 'primary.main',
  }),
};
