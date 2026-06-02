import { createTheme } from '@mui/material/styles';

// SprintDesk — a warm "paper & ink" editorial theme, deliberately
// un-template-like: cream surfaces, ink-black text, a single rust accent.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#C2451E' },      // rust
    secondary: { main: '#1F2421' },    // ink
    background: { default: '#F4EFE6', paper: '#FBF8F1' },
    text: { primary: '#1F2421', secondary: '#6B6358' },
    success: { main: '#2BA37A' },
    warning: { main: '#C9962B' },
    error: { main: '#D14A3D' },
    divider: 'rgba(31,36,33,0.12)',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Fraunces", "Iowan Old Style", Georgia, serif',
    h6: { fontWeight: 600, letterSpacing: '-0.01em' },
    subtitle1: { fontFamily: '"Spline Sans", system-ui, sans-serif', fontWeight: 600 },
    button: { fontFamily: '"Spline Sans", system-ui, sans-serif', textTransform: 'none', fontWeight: 600 },
    body1: { fontFamily: '"Spline Sans", system-ui, sans-serif' },
    body2: { fontFamily: '"Spline Sans", system-ui, sans-serif' },
    caption: { fontFamily: '"Spline Sans", system-ui, sans-serif' },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
  },
});
