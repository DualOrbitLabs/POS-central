import { alpha, createTheme } from '@mui/material/styles';

const FONT_SANS = '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Cascadia Mono", "Consolas", monospace';

export const theme = createTheme({
  spacing: 8, // 8pt spatial grid: 0.5 = 4px, 1 = 8px, 1.5 = 12px, 2 = 16px, 3 = 24px, 4 = 32px
  palette: {
    mode: 'light',
    primary: { main: '#2563eb', dark: '#1d4ed8' },
    secondary: { main: '#0f766e' },
    background: { default: '#f4f6f8', paper: '#ffffff' },
    text: { primary: '#101923', secondary: '#617080' },
    divider: '#e2e8f0',
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: FONT_SANS,
    fontFamilyMono: FONT_MONO,
    h1: {
      fontSize: '1.75rem',
      fontWeight: 700,
      letterSpacing: '-0.03em',
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '1.375rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.25,
    },
    h3: {
      fontSize: '1.125rem',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      lineHeight: 1.3,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      lineHeight: 1.35,
    },
    subtitle2: {
      fontSize: '0.8125rem',
      fontWeight: 600,
      letterSpacing: '0.01em',
    },
    body1: {
      fontSize: '0.9375rem',
      lineHeight: 1.45,
    },
    body2: {
      fontSize: '0.8125rem',
      lineHeight: 1.45,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '-0.005em',
    },
  },
  components: {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true,
      },
      styleOverrides: {
        root: ({ theme: t }) => ({
          transition: 'background-color 120ms ease, border-color 120ms ease, color 120ms ease, transform 80ms ease',
          '&:focus-visible': {
            outline: `2px solid ${t.palette.primary.main}`,
            outlineOffset: 2,
          },
          '&:active:not(:disabled)': {
            transform: 'translateY(1px)',
          },
        }),
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: ({ theme: t }) => ({
          minHeight: 48,
          padding: '10px 16px',
          borderRadius: 8,
          '&:disabled': {
            opacity: 0.55,
          },
          '&.MuiButton-outlined': {
            borderColor: t.palette.divider,
            color: t.palette.text.primary,
            '&:hover': {
              borderColor: alpha(t.palette.text.primary, 0.35),
              backgroundColor: alpha(t.palette.text.primary, 0.04),
            },
          },
        }),
        sizeSmall: {
          minHeight: 44,
          padding: '8px 12px',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minWidth: 44,
          minHeight: 44,
          borderRadius: 8,
          '&:hover': {
            backgroundColor: alpha(t.palette.text.primary, 0.06),
          },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minHeight: 48,
          borderRadius: 8,
          backgroundColor: t.palette.background.paper,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: t.palette.divider,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(t.palette.text.primary, 0.4),
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: t.palette.primary.main,
            borderWidth: 2,
          },
        }),
        input: {
          padding: '12px 14px',
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minHeight: 48,
          padding: '8px 16px',
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
          borderColor: t.palette.divider,
          color: t.palette.text.secondary,
          '&.Mui-selected': {
            color: t.palette.primary.main,
            borderColor: t.palette.primary.main,
            backgroundColor: alpha(t.palette.primary.main, 0.08),
            '&:hover': {
              backgroundColor: alpha(t.palette.primary.main, 0.12),
            },
          },
        }),
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 48,
          textTransform: 'none',
          fontWeight: 600,
          padding: '12px 16px',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: ({ theme: t }) => ({
          border: `1px solid ${t.palette.divider}`,
          borderRadius: 8,
          boxShadow: 'none',
          backgroundImage: 'none',
        }),
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        outlined: ({ theme: t }) => ({
          borderColor: t.palette.divider,
        }),
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme: t }) => ({
          border: `1px solid ${t.palette.divider}`,
          borderRadius: 12,
          boxShadow: '0 12px 32px rgba(16, 25, 35, 0.12)',
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderBottom: `1px solid ${t.palette.divider}`,
          padding: '12px 16px',
          fontVariantNumeric: 'tabular-nums',
        }),
        head: ({ theme: t }) => ({
          fontWeight: 600,
          fontSize: '0.75rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: t.palette.text.secondary,
          backgroundColor: t.palette.background.default,
        }),
      },
    },
  },
});
