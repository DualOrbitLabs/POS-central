import { alpha, createTheme } from '@mui/material/styles';
import { RADIUS, SPACING, TOUCH, TRANSITIONS, TYPOGRAPHY } from './tokens.js';

export const theme = createTheme({
  spacing: SPACING.unit,
  palette: {
    mode: 'light',
    primary: { main: '#2563eb', dark: '#1d4ed8' },
    secondary: { main: '#0f766e' },
    background: { default: '#f4f6f8', paper: '#ffffff' },
    text: { primary: '#101923', secondary: '#617080' },
    divider: '#e2e8f0',
  },
  shape: { borderRadius: RADIUS.md },
  typography: {
    fontFamily: TYPOGRAPHY.fontSans,
    fontFamilyMono: TYPOGRAPHY.fontMono,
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
          transition: `background-color ${TRANSITIONS.fast}, border-color ${TRANSITIONS.fast}, color ${TRANSITIONS.fast}, transform ${TRANSITIONS.press}`,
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
          minHeight: TOUCH.pos,
          padding: '10px 16px',
          borderRadius: RADIUS.md,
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
          minHeight: TOUCH.min,
          padding: '8px 12px',
        },
        sizeLarge: {
          minHeight: TOUCH.large,
          padding: '12px 20px',
          fontSize: '1rem',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minWidth: TOUCH.min,
          minHeight: TOUCH.min,
          borderRadius: RADIUS.md,
          '&:hover': {
            backgroundColor: alpha(t.palette.text.primary, 0.06),
          },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minHeight: TOUCH.pos,
          borderRadius: RADIUS.md,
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
          minHeight: TOUCH.pos,
          padding: '8px 16px',
          borderRadius: RADIUS.md,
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
          minHeight: TOUCH.pos,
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
          borderRadius: RADIUS.md,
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
          borderRadius: RADIUS.lg,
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
