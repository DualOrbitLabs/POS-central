import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2563eb', dark: '#1d4ed8' },
    secondary: { main: '#0f766e' },
    background: { default: '#f4f6f8', paper: '#ffffff' },
    text: { primary: '#101923', secondary: '#617080' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", sans-serif',
    h1: { fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 750, letterSpacing: '-0.06em', lineHeight: 1.05 },
    h6: { fontWeight: 700, letterSpacing: '-0.02em' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, padding: '11px 18px' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { border: '1px solid #e8edf2', boxShadow: '0 8px 30px rgba(16, 25, 35, 0.04)' },
      },
    },
  },
});
